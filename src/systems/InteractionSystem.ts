export const movementKeys = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft',
])

export function releasePointerLock(canvas: HTMLCanvasElement | null) {
  if (canvas && document.pointerLockElement === canvas) {
    document.exitPointerLock()
  }
}
