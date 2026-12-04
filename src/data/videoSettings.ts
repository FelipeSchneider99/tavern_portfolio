export const frameRateOptions = [
  { active: 30, idle: 15 },
  { active: 60, idle: 30 },
  { active: 120, idle: 60 },
  { active: 144, idle: 60 },
] as const

export type FrameRateOption = typeof frameRateOptions[number]

const storageKey = 'tavern.video.fps.v1'

export function readFrameRate(): FrameRateOption {
  try {
    const saved = Number(localStorage.getItem(storageKey))
    return frameRateOptions.find(({ active }) => active === saved) ?? frameRateOptions[0]
  } catch {
    return frameRateOptions[0]
  }
}

export function saveFrameRate(option: FrameRateOption) {
  try {
    localStorage.setItem(storageKey, String(option.active))
  } catch { /* Keep the selected limit for this session. */ }
}
