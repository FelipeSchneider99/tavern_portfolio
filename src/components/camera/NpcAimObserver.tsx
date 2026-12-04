import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Quaternion, Vector3 } from 'three'
import type { NpcId } from '../../data/npcDialogues'
import { findNpcIdInAim } from '../../systems/NpcInteraction'

const sampleInterval = 0.1

export function NpcAimObserver({ onAim }: { onAim: (npc: NpcId | null) => void }) {
  const elapsed = useRef(sampleInterval)
  const previousAim = useRef<NpcId | null>(null)
  const lastPosition = useRef(new Vector3(Infinity, Infinity, Infinity))
  const lastRotation = useRef(new Quaternion())

  useFrame(({ scene, camera }, delta) => {
    elapsed.current += delta
    if (elapsed.current < sampleInterval) return
    elapsed.current = 0
    if (lastPosition.current.distanceToSquared(camera.position) < 1e-6 &&
      Math.abs(lastRotation.current.dot(camera.quaternion)) > 1 - 1e-8) return
    lastPosition.current.copy(camera.position)
    lastRotation.current.copy(camera.quaternion)

    const npc = findNpcIdInAim(scene, camera)
    if (npc !== previousAim.current) {
      previousAim.current = npc
      onAim(npc)
    }
  })

  useEffect(() => () => onAim(null), [onAim])
  return null
}
