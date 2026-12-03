import { Component } from 'react'
import type { ReactNode } from 'react'

export class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-unavailable" role="alert">
          <p>A cena 3D não pôde ser iniciada.</p>
          <button onClick={() => window.location.reload()}>Recarregar</button>
        </div>
      )
    }

    return this.props.children
  }
}
