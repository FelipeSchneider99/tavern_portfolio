import type { CatVoice } from '../data/tavernModel'

const sampleRate = 12_000
const tau = 2 * Math.PI

const meows = {
  'tofu-meow': { duration: 0.32, attack: 0.022, startPitch: 550, pitchRise: 290, pitchFall: 130 },
  'gatao-meow': { duration: 0.57, attack: 0.04, startPitch: 310, pitchRise: 125, pitchFall: 115 },
}

export function createCatSound(context: BaseAudioContext, voiceId: CatVoice) {
  const meow = voiceId === 'purr' ? null : meows[voiceId]
  const duration = meow?.duration ?? 0.8
  const attack = meow?.attack ?? 0.035
  const buffer = context.createBuffer(1, Math.round(sampleRate * duration), sampleRate)
  const samples = buffer.getChannelData(0)
  let phase = 0
  let noise = 0
  let noiseBits = 0x5a3f

  for (let index = 0; index < samples.length; index++) {
    const time = index / sampleRate
    const progress = time / duration
    const envelope = Math.min(1, time / attack) * (1 - progress) ** 0.8
    let voice: number

    if (meow) {
      // Step the pitch like a chip synth while keeping the rise and fall of a meow.
      const step = Math.floor(time * 60) / (60 * duration)
      const pitch = meow.startPitch + meow.pitchRise * Math.sin(Math.PI * step) - meow.pitchFall * step
      phase += tau * pitch / sampleRate
      const brightness = Math.sin(Math.PI * progress)
      voice = 0.56 * Math.sin(phase) + 0.24 * Math.sin(2 * phase)
        + brightness * (0.24 * Math.sin(3 * phase) + 0.12 * Math.sin(5 * phase))
    } else {
      // Clocked noise and a low pulse give the purr a soft, grainy vibration.
      if (index % 4 === 0) {
        noiseBits = (noiseBits >>> 1) | (((noiseBits ^ (noiseBits >>> 1)) & 1) << 14)
        noise += ((noiseBits & 1 ? 1 : -1) - noise) * 0.25
      }
      const pulse = 0.3 + 0.7 * ((1 + Math.cos(tau * 24 * time)) / 2) ** 2
      const breath = 0.65 + 0.35 * Math.abs(Math.sin(tau * time / duration))
      voice = pulse * breath * (0.57 * Math.sin(tau * 106 * time)
        + 0.21 * Math.sin(tau * 212 * time) + 0.26 * noise)
    }

    samples[index] = Math.round(voice * envelope * (meow ? 0.32 : 0.28) * 127) / 127
  }

  return buffer
}
