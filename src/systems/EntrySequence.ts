import gsap from 'gsap'
import { MathUtils, Quaternion, Vector3 } from 'three'
import type { PerspectiveCamera, Vector3Tuple } from 'three'
import { tavernDoorStopZ, tavernPathX } from '../data/tavernModel'
import { tavernGroundY } from '../data/tavernTerrain'

export const tavernFieldOfView = 58
const eyeHeight = 1.65
export const explorationStart: Vector3Tuple = [0, eyeHeight, -2.7]

const facadeFocus = new Vector3(-4.6, 8.75, 0.2)
const forward = new Quaternion()

export function frameFacade(camera: PerspectiveCamera, aspect: number) {
  const halfWidthPerMeter = Math.tan(MathUtils.degToRad(tavernFieldOfView / 2)) * aspect
  const distance = Math.min(66, Math.max(30, 6 + 16 / halfWidthPerMeter))
  const x = tavernPathX(distance)
  camera.position.set(x, eyeHeight + tavernGroundY(x, distance) - tavernGroundY(0, 0), distance)
  camera.lookAt(facadeFocus)
}

export function walkToDoor(camera: PerspectiveCamera, reducedMotion: boolean, onComplete: () => void) {
  const startingZ = camera.position.z
  const startingRotation = camera.quaternion.clone()
  const duration = reducedMotion ? 0 : MathUtils.clamp((startingZ - tavernDoorStopZ) / 4, 6, 10)
  const progress = { value: 0 }

  return gsap.to(progress, {
    value: 1,
    duration,
    ease: 'sine.inOut',
    onUpdate: () => {
      const z = MathUtils.lerp(startingZ, tavernDoorStopZ, progress.value)
      const x = tavernPathX(z)
      const stride = reducedMotion ? 0 : Math.sin(progress.value * duration * Math.PI * 3.6)
        * Math.sin(progress.value * Math.PI) * 0.022
      camera.position.set(x, eyeHeight + tavernGroundY(x, z) - tavernGroundY(0, 0) + stride, z)
      camera.quaternion.slerpQuaternions(startingRotation, forward, MathUtils.smoothstep(progress.value, 0, 0.58))
    },
    onComplete,
  })
}

export function enterTavern(camera: PerspectiveCamera, duration: number, onComplete: () => void) {
  const [x, y, z] = explorationStart
  return gsap
    .to(camera.position, { x, y, z, duration, ease: 'sine.inOut', onComplete })
}
