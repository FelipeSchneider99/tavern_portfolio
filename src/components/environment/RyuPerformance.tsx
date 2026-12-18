import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import type { AnimationClip, Object3D } from 'three'
import { RyuAnimation } from '../../systems/RyuAnimation'
import type { RyuPhase } from '../../systems/RyuAnimation'

export type RyuInteraction = {
  engaged: boolean
  speaking: boolean
  onReady: (ready: boolean) => void
  onPlaying: (playing: boolean) => void
}

export function RyuPerformance({ npc, clips, engaged, speaking, onReady, onPlaying }: RyuInteraction & {
  npc: Object3D | undefined
  clips: AnimationClip[]
}) {
  const animation = useRef<RyuAnimation | null>(null)
  const previousPhase = useRef<RyuPhase | undefined>(undefined)
  const status = useRef<{ ready: boolean; playing: boolean } | undefined>(undefined)

  useLayoutEffect(() => {
    const performer = npc ? RyuAnimation.create(npc, clips) : null
    animation.current = performer
    previousPhase.current = undefined
    status.current = undefined
    return () => {
      performer?.dispose()
      animation.current = null
    }
  }, [npc, clips])

  useLayoutEffect(() => {
    status.current = undefined
  }, [engaged])

  useFrame(({ gl }, delta) => {
    const performer = animation.current
    performer?.advance(delta, engaged, speaking)
    const phase = performer?.phase
    const ready = engaged && (!performer || phase === 'waiting' || phase === 'talking')
    const playing = performer ? phase === 'playing' : !engaged

    if (phase !== previousPhase.current) {
      // Refresh cached shadows at pose changes without rendering a shadow pass every frame.
      gl.shadowMap.needsUpdate = true
      previousPhase.current = phase
    }
    if (status.current?.ready !== ready || status.current?.playing !== playing) {
      if (status.current?.ready !== ready) onReady(ready)
      if (status.current?.playing !== playing) onPlaying(playing)
      status.current = { ready, playing }
    }
  })

  return null
}
