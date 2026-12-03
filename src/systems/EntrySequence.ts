import gsap from 'gsap'
import type { Camera, Vector3Tuple } from 'three'

export const initialPosition: Vector3Tuple = [0, 1.65, 9]
export const initialRotation: Vector3Tuple = [0.045, 0, 0]
export const explorationStart: Vector3Tuple = [0, 1.65, -2.7]

export function enterTavern(camera: Camera, duration: number, onComplete: () => void) {
  const [x, y, z] = explorationStart
  return gsap
    .timeline({ onComplete, defaults: { duration, ease: 'power2.inOut' } })
    .to(camera.position, { x, y, z }, 0)
    .to(camera.rotation, { x: 0, y: 0, z: 0 }, 0)
}
