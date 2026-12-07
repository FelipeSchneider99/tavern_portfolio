import { useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect } from 'react'
import { PerspectiveCamera } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { enterTavern, frameFacade, walkToDoor } from '../../systems/EntrySequence'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'

export function CinematicCamera({
  state,
  dispatch,
}: {
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
}) {
  const camera = useThree((root) => root.camera)
  const { width, height } = useThree((root) => root.size)
  const reducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    if (state === 'LANDING' && camera instanceof PerspectiveCamera && width && height) {
      frameFacade(camera, width / height)
    }
  }, [camera, height, state, width])

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    if (state === 'APPROACHING') {
      const tween = walkToDoor(camera, reducedMotion, () => dispatch('APPROACH_COMPLETE'))
      return () => { tween.kill() }
    }
    if (state === 'ENTERING') {
      const tween = enterTavern(camera, reducedMotion ? 0 : 2, () => dispatch('ENTRY_COMPLETE'))
      return () => { tween.kill() }
    }
  }, [camera, dispatch, reducedMotion, state])

  return null
}
