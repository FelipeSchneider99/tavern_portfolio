import { useMemo } from 'react'
import { Object3D } from 'three'
import { tavernEntranceX, tavernFrontDepth } from '../../data/tavernModel'

export function InteriorShadows() {
  const target = useMemo(() => {
    const center = new Object3D()
    center.position.set(tavernEntranceX, 0, -tavernFrontDepth)
    return center
  }, [])

  return (
    <>
      <primitive object={target} />
      <directionalLight
        name="Interior shadows"
        target={target}
        position={[tavernEntranceX + 1.2, 4.2, -tavernFrontDepth - 0.85]}
        color="#fff1dc"
        intensity={1.85}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={0.2}
        shadow-camera-far={17}
        shadow-normalBias={0.025}
      />
    </>
  )
}
