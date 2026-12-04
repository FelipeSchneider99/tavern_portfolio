import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector2 } from 'three'
import type { Group, PointLight, Vector3Tuple } from 'three'

const flameProfile = [
  new Vector2(0, 0),
  new Vector2(0.024, 0.012),
  new Vector2(0.034, 0.041),
  new Vector2(0.026, 0.085),
  new Vector2(0.012, 0.125),
  new Vector2(0, 0.158),
]
const candleIntensity = 1.45
const candleReach = 2.05

const vertexShader = `
  varying float height;

  void main() {
    height = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  varying float height;

  void main() {
    vec3 core = vec3(3.8, 2.6, 0.72);
    vec3 tip = vec3(2.7, 0.53, 0.04);
    gl_FragColor = vec4(mix(core, tip, smoothstep(0.055, 0.14, height)), 1.0);
  }
`

export function CandleFlame({
  position, phase, animated,
}: {
  position: Vector3Tuple
  phase: number
  animated: boolean
}) {
  const flame = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    if (!animated) return
    elapsed.current += Math.min(delta, 0.05)
    const pulse = Math.sin(elapsed.current * 7 + phase) * 0.75
      + Math.sin(elapsed.current * 13 - phase) * 0.25
    if (flame.current) {
      flame.current.scale.y = 1 + pulse * 0.14
      flame.current.rotation.z = pulse * 0.11
    }
    if (light.current) {
      const swell = Math.sin(elapsed.current * 4.2 + phase) * 0.82 + pulse * 0.18
      light.current.intensity = candleIntensity + swell * 0.48
      light.current.distance = candleReach + swell * 0.36
    }
  })

  return (
    <group name="Candle flame" position={position}>
      <group ref={flame}>
        <mesh>
          <latheGeometry args={[flameProfile, 8]} />
          <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} />
        </mesh>
      </group>
      <pointLight
        ref={light}
        name="Candle light"
        color="#ffad5b"
        intensity={candleIntensity}
        distance={candleReach}
        position={[0, 0.12, 0]}
      />
    </group>
  )
}
