export function releasePointerLock(canvas: HTMLCanvasElement | null) {
  if (canvas && document.pointerLockElement === canvas) {
    document.exitPointerLock()
  }
}
