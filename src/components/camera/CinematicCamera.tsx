import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { enterTavern } from '../../systems/EntrySequence'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'

export function CinematicCamera({
  state,
  dispatch,
}: {
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
}) {
  const camera = useThree((root) => root.camera)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (state !== 'ENTERING') return

    const tween = enterTavern(camera, reducedMotion ? 0 : 2, () => dispatch('ENTRY_COMPLETE'))
    return () => { tween.kill() }
  }, [camera, dispatch, reducedMotion, state])

  return null
}
