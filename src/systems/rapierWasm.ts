export * from '@dimforge/rapier3d'

// Vite instantiates the standalone Wasm before these exports become available.
// React Three Rapier still calls the compatibility package's async init hook.
export function init() {
  return Promise.resolve()
}
