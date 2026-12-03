import { useEffect } from 'react'
import type { RefObject } from 'react'
import type { Euler } from 'three'

const maxPitch = Math.PI / 2 - 0.06

export function usePointerLook(canvas: HTMLCanvasElement, active: boolean, angles: RefObject<Euler>) {
  useEffect(() => {
    if (!active) return

    function onMouseMove(event: MouseEvent) {
      const rotation = angles.current
      rotation.y -= event.movementX * 0.002
      rotation.x = Math.max(-maxPitch, Math.min(maxPitch, rotation.x - event.movementY * 0.002))
    }

    canvas.addEventListener('mousemove', onMouseMove)
    return () => canvas.removeEventListener('mousemove', onMouseMove)
  }, [active, angles, canvas])
}
