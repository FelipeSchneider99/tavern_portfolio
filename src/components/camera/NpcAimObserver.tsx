import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { NpcId } from '../../data/npcDialogues'
import { findNpcIdInAim } from '../../systems/NpcInteraction'

const sampleInterval = 0.1

export function NpcAimObserver({ onAim }: { onAim: (npc: NpcId | null) => void }) {
  const elapsed = useRef(sampleInterval)
  const previousAim = useRef<NpcId | null>(null)

  useFrame(({ scene, camera }, delta) => {
    elapsed.current += delta
    if (elapsed.current < sampleInterval) return
    elapsed.current = 0

    const npc = findNpcIdInAim(scene, camera)
    if (npc !== previousAim.current) {
      previousAim.current = npc
      onAim(npc)
    }
  })

  useEffect(() => () => onAim(null), [onAim])
  return null
}
