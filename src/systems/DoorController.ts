import gsap from 'gsap'
import type { Euler } from 'three'

export function openDoor(rotation: Euler, duration: number, onComplete: () => void) {
  return gsap.to(rotation, {
    y: Math.PI / 2,
    duration,
    ease: 'power2.inOut',
    onComplete,
  })
}
