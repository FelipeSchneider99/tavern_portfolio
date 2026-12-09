import type { CatVoice } from '../data/tavernModel'
import { createCatSound } from './CatSounds'

type Position = { x: number; y: number; z: number }
export type AudioVolumes = { master: number; music: number }

const volumeKey = 'tavern.audio.v1'
const defaultVolumes: AudioVolumes = { master: 100, music: 100 }
const ocarinaLevel = 0.38
const audioDirectory = import.meta.env.BASE_URL + 'audio/'
const tracks = [
  'luz-de-brasa-acompanhamento.ogg',
  'luz-de-brasa-ocarina.ogg',
] as const

export function readAudioVolumes(): AudioVolumes {
  try {
    const stored = JSON.parse(localStorage.getItem(volumeKey) ?? 'null')
    if (stored && [stored.master, stored.music].every((value) =>
      Number.isInteger(value) && value >= 0 && value <= 100,
    )) return { master: stored.master, music: stored.music }
  } catch { /* Audio controls still work when storage is unavailable. */ }
  return defaultVolumes
}

export function saveAudioVolumes(volumes: AudioVolumes) {
  try {
    localStorage.setItem(volumeKey, JSON.stringify(volumes))
  } catch { /* Keep the current settings for this session. */ }
}

export class TavernAudio {
  private readonly context = new AudioContext()
  private readonly master = this.context.createGain()
  private readonly music = this.context.createGain()
  private readonly accompaniment = this.context.createGain()
  private readonly ocarina = this.context.createGain()
  private readonly spatial = new PannerNode(this.context, {
    panningModel: 'equalpower',
    distanceModel: 'exponential',
    refDistance: 1.4,
    maxDistance: 18,
    rolloffFactor: 1.2,
  })
  private readonly requests = new AbortController()
  private buffers: AudioBuffer[] | undefined
  private loading = false
  private started = false
  private inside = false
  private hasEmitter = false
  private ryuPlaying = true
  private paperNoise?: AudioBuffer
  private readonly catSounds = new Map<CatVoice, AudioBuffer>()
  private catVoice?: { source: AudioBufferSourceNode; gain: GainNode }

  constructor(private volumes: AudioVolumes = defaultVolumes) {
    this.master.gain.value = 0.55 * volumes.master / 100
    this.music.gain.value = 0
    this.accompaniment.gain.value = 0.24
    this.ocarina.gain.value = 0
    this.accompaniment.connect(this.music)
    this.ocarina.connect(this.spatial).connect(this.music)
    this.music.connect(this.master)
    this.master.connect(this.context.destination)
  }

  resume() {
    if (this.context.state !== 'running') {
      void this.context.resume().catch(() => {})
    }
    if (this.buffers || this.loading) return
    this.loading = true
    void this.loadTracks()
  }

  setPageVisible(visible: boolean) {
    if (visible) this.resume()
    else void this.context.suspend().catch(() => {})
  }

  private async loadTracks() {
    try {
      this.buffers = await Promise.all(tracks.map(async (file) => {
        const response = await fetch(audioDirectory + file, { signal: this.requests.signal })
        if (!response.ok) throw new Error(file + ' (' + response.status + ')')
        return this.context.decodeAudioData(await response.arrayBuffer())
      }))
      this.startIfInside()
    } catch (error) {
      if (!this.requests.signal.aborted) console.warn('A trilha da taverna não carregou.', error)
    } finally {
      this.loading = false
    }
  }

  private startIfInside() {
    if (!this.inside || !this.buffers || this.started || this.requests.signal.aborted) return
    const start = this.context.currentTime + 0.045
    const loopEnd = Math.min(...this.buffers.map((buffer) => buffer.duration))
    const outputs = [this.accompaniment, this.ocarina]
    this.buffers.forEach((buffer, index) => {
      const source = this.context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopEnd = loopEnd
      source.connect(outputs[index])
      source.start(start)
    })
    this.started = true
  }

  setInside(inside: boolean) {
    this.inside = inside
    this.updateMusicVolume()
    this.startIfInside()
  }

  setVolumes(volumes: AudioVolumes) {
    this.volumes = volumes
    this.fadeGain(this.master, 0.55 * volumes.master / 100)
    this.updateMusicVolume()
  }

  setRyuPlaying(playing: boolean) {
    if (this.ryuPlaying === playing) return
    this.ryuPlaying = playing
    this.updateOcarinaVolume()
  }

  playPaper() {
    if (!this.paperNoise) {
      const { sampleRate } = this.context
      this.paperNoise = this.context.createBuffer(1, Math.ceil(sampleRate * 0.36), sampleRate)
      const samples = this.paperNoise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }

    const now = this.context.currentTime
    const source = this.context.createBufferSource()
    source.buffer = this.paperNoise
    const filter = this.context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.65
    filter.frequency.setValueAtTime(1300, now)
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.09)
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.36)
    const envelope = this.context.createGain()
    envelope.gain.setValueAtTime(0, now)
    envelope.gain.linearRampToValueAtTime(0.5, now + 0.045)
    envelope.gain.linearRampToValueAtTime(0.09, now + 0.12)
    envelope.gain.linearRampToValueAtTime(0.35, now + 0.175)
    envelope.gain.exponentialRampToValueAtTime(0.008, now + 0.36)

    source.connect(filter).connect(envelope).connect(this.master)
    source.onended = () => { source.disconnect(); filter.disconnect(); envelope.disconnect() }
    source.start(now)
  }

  playCat(voice: CatVoice) {
    if (this.context.state === 'closed') return
    if (this.context.state !== 'running') this.resume()

    let buffer = this.catSounds.get(voice)
    if (!buffer) {
      buffer = createCatSound(this.context, voice)
      this.catSounds.set(voice, buffer)
    }

    const now = this.context.currentTime
    if (this.catVoice) {
      const previous = this.catVoice
      previous.gain.gain.setValueAtTime(1, now)
      previous.gain.gain.linearRampToValueAtTime(0, now + 0.015)
      previous.source.stop(now + 0.015)
    }

    const source = this.context.createBufferSource()
    const gain = this.context.createGain()
    source.buffer = buffer
    source.connect(gain).connect(this.master)
    this.catVoice = { source, gain }
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (this.catVoice?.source === source) this.catVoice = undefined
    }
    source.start(now)
  }

  private updateMusicVolume() {
    this.fadeGain(this.music, this.inside ? this.volumes.music / 100 : 0)
  }

  private updateOcarinaVolume() {
    this.fadeGain(this.ocarina, this.hasEmitter && this.ryuPlaying ? ocarinaLevel : 0)
  }

  private fadeGain(node: GainNode, value: number) {
    const now = this.context.currentTime
    node.gain.cancelScheduledValues(now)
    node.gain.setTargetAtTime(value, now, 0.04)
  }

  updateSpatial(position: Position, forward: Position, up: Position, emitter: Position | null) {
    if (!this.inside || this.context.state !== 'running') return
    const listener = this.context.listener
    const now = this.context.currentTime
    const update = (param: AudioParam, value: number) => param.setTargetAtTime(value, now, 0.035)
    if (listener.positionX && listener.forwardX && listener.upX) {
      update(listener.positionX, position.x)
      update(listener.positionY, position.y)
      update(listener.positionZ, position.z)
      update(listener.forwardX, forward.x)
      update(listener.forwardY, forward.y)
      update(listener.forwardZ, forward.z)
      update(listener.upX, up.x)
      update(listener.upY, up.y)
      update(listener.upZ, up.z)
    } else {
      // Firefox exposes the listener's position and orientation through these methods.
      listener.setPosition(position.x, position.y, position.z)
      listener.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z)
    }

    if (emitter) {
      update(this.spatial.positionX, emitter.x)
      update(this.spatial.positionY, emitter.y)
      update(this.spatial.positionZ, emitter.z)
    }
    if (Boolean(emitter) !== this.hasEmitter) {
      this.hasEmitter = Boolean(emitter)
      this.updateOcarinaVolume()
    }
  }

  dispose() {
    this.requests.abort()
    void this.context.close().catch(() => {})
  }
}
