import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { PointLight, ShaderMaterial, Vector3Tuple } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const initialTime = 0.8

const flameShader = `
  uniform float time;
  varying vec2 vUv;

  float tongue(vec2 uv, float center, float width, float phase) {
    float height = 0.51 + 0.15 * sin(time * 5.2 + phase) + 0.12 * sin(time * 8.1 - phase);
    float rise = uv.y / height;
    float sway = sin(rise * 4.8 - time * 5.5 + phase) * rise * 0.095;
    float edge = width * (1.0 - 0.94 * clamp(rise, 0.0, 1.0));
    float taper = 1.0 - smoothstep(0.84, 1.0, rise);
    return taper * (1.0 - smoothstep(edge * 0.72, edge, abs(uv.x - center - sway)));
  }

  void main() {
    float body = max(tongue(vUv, 0.32, 0.23, 1.1), tongue(vUv, 0.68, 0.22, 4.2));
    body = max(body, tongue(vUv, 0.5, 0.29, 2.6));
    float core = tongue(vec2(vUv.x, vUv.y * 1.65), 0.51, 0.26, 2.1);
    vec3 fire = mix(vec3(1.4, 0.11, 0.015), vec3(3.6, 1.2, 0.11), core);
    fire = mix(fire, vec3(4.1, 2.3, 0.54), core * (1.0 - smoothstep(0.04, 0.3, vUv.y)));
    float alpha = max(body, core) * smoothstep(0.0, 0.035, vUv.y);
    gl_FragColor = vec4(fire, alpha * 0.94);
  }
`

const smokeShader = `
  uniform float time;
  varying vec2 vUv;

  void main() {
    float opacity = 0.0;
    for (int i = 0; i < 6; i++) {
      float seed = float(i);
      float age = fract(time * 0.32 + seed / 6.0);
      float sway = sin(seed * 2.7 + age * 3.1) * (0.04 + 0.16 * age);
      vec2 delta = vUv - vec2(0.48 + sway, 0.1 + age * 0.74);
      float radius = mix(0.085, 0.22, age);
      float contour = length(delta * vec2(1.0, 1.28));
      contour += sin(delta.x * 33.0 + seed) * sin(delta.y * 31.0 - age * 7.0) * 0.018;
      float cloud = 1.0 - smoothstep(radius * 0.28, radius, contour);
      float lifetime = smoothstep(0.0, 0.14, age) * (1.0 - smoothstep(0.55, 1.0, age));
      opacity += cloud * lifetime * 0.34;
    }
    gl_FragColor = vec4(0.32, 0.32, 0.35, min(opacity, 0.42));
  }
`

export function HearthEffects({ position }: { position: Vector3Tuple }) {
  const flicker = useRef<PointLight>(null)
  const flame = useRef<ShaderMaterial>(null)
  const smoke = useRef<ShaderMaterial>(null)
  const elapsed = useRef(initialTime)
  const reducedMotion = useReducedMotion()
  const uniforms = useMemo(() => ({
    flame: { time: { value: initialTime } },
    smoke: { time: { value: initialTime } },
  }), [])

  useFrame((_, delta) => {
    if (reducedMotion) return

    elapsed.current += Math.min(delta, 0.05)
    const time = elapsed.current
    if (flame.current) flame.current.uniforms.time.value = time
    if (smoke.current) smoke.current.uniforms.time.value = time
    if (flicker.current) {
      flicker.current.intensity = 12 + 2.3 * Math.sin(time * 6.4) + 1.2 * Math.sin(time * 10.1)
    }
  })

  return (
    <group name="Hearth effects" position={position}>
      <Billboard lockX lockZ position={[0, 1.05, -0.16]}>
        <mesh name="Hearth smoke">
          <planeGeometry args={[1.35, 1.58]} />
          <shaderMaterial
            ref={smoke}
            uniforms={uniforms.smoke}
            vertexShader={vertexShader}
            fragmentShader={smokeShader}
            transparent
            depthWrite={false}
          />
        </mesh>
      </Billboard>
      <Billboard lockX lockZ position={[0, 0.64, 0]}>
        <mesh name="Hearth fire" renderOrder={1}>
          <planeGeometry args={[1.26, 1.28]} />
          <shaderMaterial
            ref={flame}
            uniforms={uniforms.flame}
            vertexShader={vertexShader}
            fragmentShader={flameShader}
            transparent
            depthWrite={false}
          />
        </mesh>
      </Billboard>
      <pointLight
        ref={flicker}
        name="Hearth light"
        position={[-0.15, 0.44, 0.5]}
        color="#ff913f"
        intensity={12}
        distance={4.8}
      />
    </group>
  )
}
