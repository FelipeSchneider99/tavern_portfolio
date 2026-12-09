import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Quaternion, Vector3 } from 'three'
import type { DoorClosure } from '../../systems/DoorController'
import { findInteractionInAim } from '../../systems/NpcInteraction'
import type { InteractionTarget } from '../../systems/NpcInteraction'

const sampleInterval = 0.1

export function NpcAimObserver({ onAim, doorClosure }: {
  onAim: (target: InteractionTarget | null) => void
  doorClosure: DoorClosure
}) {
  const elapsed = useRef(sampleInterval)
  const previousAim = useRef<InteractionTarget | null>(null)
  const lastPosition = useRef(new Vector3(Infinity, Infinity, Infinity))
  const lastRotation = useRef(new Quaternion())
  const lastDoorClosure = useRef(doorClosure)

  useFrame(({ scene, camera }, delta) => {
    elapsed.current += delta
    if (elapsed.current < sampleInterval) return
    elapsed.current = 0
    if (doorClosure !== 'closing' && lastDoorClosure.current === doorClosure &&
      lastPosition.current.distanceToSquared(camera.position) < 1e-6 &&
      Math.abs(lastRotation.current.dot(camera.quaternion)) > 1 - 1e-8) return
    lastPosition.current.copy(camera.position)
    lastRotation.current.copy(camera.quaternion)
    lastDoorClosure.current = doorClosure

    const target = findInteractionInAim(scene, camera, doorClosure === 'open')
    if (target !== previousAim.current) {
      previousAim.current = target
      onAim(target)
    }
  })

  useEffect(() => () => onAim(null), [onAim])
  return null
}
