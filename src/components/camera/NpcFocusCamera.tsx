import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { focusOnNpc } from '../../systems/NpcInteraction'
import type { NpcTarget } from '../../systems/NpcInteraction'

export function NpcFocusCamera({ target, onFocused }: {
  target: NpcTarget | null
  onFocused: (target: NpcTarget) => void
}) {
  const camera = useThree((state) => state.camera)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    if (target && camera instanceof PerspectiveCamera) {
      return focusOnNpc(camera, target.focus, reducedMotion ? 0 : 0.42, () => onFocused(target))
    }
  }, [camera, onFocused, reducedMotion, target])

  return null
}
