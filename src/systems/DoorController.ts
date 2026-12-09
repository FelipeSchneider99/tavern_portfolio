import gsap from 'gsap'
import type { Euler } from 'three'

export type DoorClosure = 'open' | 'closing' | 'closed'

export function rotateDoor(rotation: Euler, angle: number, duration: number, onComplete: () => void) {
  return gsap.to(rotation, {
    y: angle,
    duration,
    ease: 'power2.inOut',
    onComplete,
  })
}
