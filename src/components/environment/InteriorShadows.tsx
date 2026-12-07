import { useMemo } from 'react'
import { Object3D } from 'three'

export function InteriorShadows() {
  const target = useMemo(() => {
    const center = new Object3D()
    center.position.set(-4.5, 0, -9.3)
    return center
  }, [])

  return (
    <>
      <primitive object={target} />
      <directionalLight
        name="Interior shadows"
        target={target}
        position={[-4.1, 4.2, -7.8]}
        color="#fff1dc"
        intensity={1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14.5}
        shadow-camera-right={14.5}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={0.2}
        shadow-camera-far={14}
        shadow-normalBias={0.025}
      />
    </>
  )
}
