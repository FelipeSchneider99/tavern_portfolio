import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

const idleAfterMs = 800
export function FrameBudget({ fps, idleFps, sceneReady }: {
  fps: number
  idleFps?: number
  sceneReady: boolean
}) {
  const get = useThree((state) => state.get)
  const { width, height } = useThree((state) => state.size)

  useEffect(() => {
    const interval = fps > 0 ? 1000 / fps : 0
    const idleInterval = idleFps ? 1000 / idleFps : interval
    let frame = 0
    let lastDraw: number | undefined
    let nextDraw = 0
    let lastInput = 0

    function draw(now: number) {
      if (document.hidden) return
      if (lastDraw === undefined || now >= nextDraw - 0.75) {
        const delta = lastDraw === undefined ? 1 / 60 : Math.min((now - lastDraw) / 1000, 0.1)
        const { advance, clock } = get()
        lastDraw = now
        const frameInterval = now - lastInput >= idleAfterMs ? idleInterval : interval
        nextDraw = Math.max(nextDraw + frameInterval, now)
        // In R3F 9, manually advanced clock values are measured in seconds.
        advance(clock.elapsedTime + delta)
      }
      if (interval) frame = requestAnimationFrame(draw)
    }

    function restart() {
      cancelAnimationFrame(frame)
      lastDraw = undefined
      nextDraw = performance.now()
      lastInput = nextDraw
      if (!document.hidden) frame = requestAnimationFrame(draw)
    }

    function markActivity() {
      const now = performance.now()
      if (now - lastInput >= idleAfterMs) nextDraw = Math.min(nextDraw, now)
      lastInput = now
    }

    restart()
    document.addEventListener('visibilitychange', restart)
    if (idleFps) {
      window.addEventListener('mousemove', markActivity, { passive: true })
      window.addEventListener('keydown', markActivity)
    }
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', restart)
      window.removeEventListener('mousemove', markActivity)
      window.removeEventListener('keydown', markActivity)
    }
  }, [fps, get, height, idleFps, sceneReady, width])

  return null
}
