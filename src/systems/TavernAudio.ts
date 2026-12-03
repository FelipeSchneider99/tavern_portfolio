type Position = { x: number; y: number; z: number }

const audioDirectory = import.meta.env.BASE_URL + 'audio/'
const tracks = [
  'luz-de-brasa-acompanhamento.ogg',
  'luz-de-brasa-ocarina.ogg',
] as const

export class TavernAudio {
  private readonly context = new AudioContext()
  private readonly master = this.context.createGain()
  private readonly accompaniment = this.context.createGain()
  private readonly ocarina = this.context.createGain()
  private readonly spatial = new PannerNode(this.context, {
    panningModel: 'equalpower',
    distanceModel: 'exponential',
    refDistance: 1.45,
    maxDistance: 18,
    rolloffFactor: 1.8,
  })
  private readonly requests = new AbortController()
  private buffers: AudioBuffer[] | undefined
  private loading = false
  private started = false
  private inside = false
  private muted = false
  private hasEmitter = false

  constructor() {
    this.master.gain.value = 0
    this.accompaniment.gain.value = 0.24
    this.ocarina.gain.value = 0
    this.accompaniment.connect(this.master)
    this.ocarina.connect(this.spatial).connect(this.master)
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
    this.updateVolume()
    this.startIfInside()
  }

  setMuted(muted: boolean) {
    this.muted = muted
    this.updateVolume()
  }

  private updateVolume() {
    const gain = this.master.gain
    const now = this.context.currentTime
    gain.cancelScheduledValues(now)
    gain.setTargetAtTime(this.inside && !this.muted ? 0.55 : 0, now, 0.09)
  }

  updateSpatial(position: Position, forward: Position, up: Position, emitter: Position | null) {
    if (!this.inside || this.context.state !== 'running') return
    const listener = this.context.listener
    const now = this.context.currentTime
    const update = (param: AudioParam, value: number) => param.setTargetAtTime(value, now, 0.035)
    update(listener.positionX, position.x)
    update(listener.positionY, position.y)
    update(listener.positionZ, position.z)
    update(listener.forwardX, forward.x)
    update(listener.forwardY, forward.y)
    update(listener.forwardZ, forward.z)
    update(listener.upX, up.x)
    update(listener.upY, up.y)
    update(listener.upZ, up.z)

    if (emitter) {
      update(this.spatial.positionX, emitter.x)
      update(this.spatial.positionY, emitter.y)
      update(this.spatial.positionZ, emitter.z)
    }
    if (Boolean(emitter) !== this.hasEmitter) {
      this.hasEmitter = Boolean(emitter)
      update(this.ocarina.gain, this.hasEmitter ? 0.9 : 0)
    }
  }

  dispose() {
    this.requests.abort()
    void this.context.close().catch(() => {})
  }
}
