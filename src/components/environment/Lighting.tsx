import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, Object3D } from 'three'
import type { ShaderMaterial } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const horizon = '#545a77'
const skyVertex = `
  varying vec3 direction;

  void main() {
    direction = position;
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = clip.xyww;
  }
`
const skyFragment = `
  varying vec3 direction;
  uniform vec3 horizon;
  uniform vec3 zenith;
  uniform vec3 twilight;
  uniform float time;

  float hash(vec2 cell) {
    return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec3 curtain(vec2 sky, float phase, float height) {
    float x = sky.x;
    float drift = time * 0.085 + phase;
    float base = height + 0.086 * sin(x * 2.7 + drift)
      + 0.035 * sin(x * 7.2 - drift * 0.75) + 0.02 * sin(x * 13.0 + drift * 0.6);
    float above = sky.y - base;
    float folds = 0.57 + 0.25 * sin(x * 35.0 + sin(x * 5.0 + drift) * 3.5)
      + 0.14 * sin(x * 73.0 - drift);
    float veil = smoothstep(-0.025, 0.025, above) * exp(-max(above, 0.0) * (10.0 + folds * 7.0));
    float hem = exp(-abs(above) * 38.0) * 0.42;
    vec3 color = mix(vec3(0.035, 0.62, 0.31), vec3(0.23, 0.13, 0.52), smoothstep(0.025, 0.20, above));
    return color * (veil * folds + hem);
  }

  void main() {
    vec3 ray = normalize(direction);
    vec3 sky = mix(horizon, zenith, smoothstep(-0.03, 0.58, ray.y));
    float glow = pow(max(dot(ray, normalize(vec3(-0.85, 0.0, 0.53))), 0.0), 4.0);
    sky = mix(sky, twilight, glow * exp(-max(ray.y, 0.0) * 5.5) * 0.55);

    vec2 angles = vec2(atan(ray.x, -ray.z), asin(clamp(ray.y, -1.0, 1.0)));
    vec2 starGrid = angles * vec2(95.0, 100.0);
    vec2 cell = floor(starGrid);
    float seed = hash(cell);
    vec2 point = vec2(0.28 + 0.44 * seed, 0.28 + 0.44 * hash(cell + vec2(19.0, 3.0)));
    float star = (1.0 - smoothstep(0.045, 0.17, length(fract(starGrid) - point))) * step(0.962, seed);
    sky += vec3(0.52, 0.62, 0.8) * star * smoothstep(0.1, 0.55, ray.y);

    float north = 1.0 - smoothstep(0.36, 1.55, abs(angles.x + 0.13));
    sky += north * (curtain(angles, 0.75, 0.56) * 0.88 + curtain(angles, 2.7, 0.46) * 0.42);
    gl_FragColor = vec4(sky, 1.0);
  }
`

export function Lighting() {
  const reducedMotion = useReducedMotion()
  const skyMaterial = useRef<ShaderMaterial>(null)
  const { target, uniforms } = useMemo(() => {
    const target = new Object3D()
    target.position.set(-5.0, 5.6, -5.0)
    return {
      target,
      uniforms: {
        horizon: { value: new Color(horizon) },
        zenith: { value: new Color('#131c39') },
        twilight: { value: new Color('#77647f') },
        time: { value: 0 },
      },
    }
  }, [])

  useFrame((_, delta) => {
    if (!reducedMotion && skyMaterial.current) skyMaterial.current.uniforms.time.value += Math.min(delta, 0.07)
  })

  return (
    <>
      <color attach="background" args={[horizon]} />
      <fogExp2 attach="fog" args={[horizon, 0.009]} />
      <mesh name="Aurora sky" frustumCulled={false} renderOrder={-100} raycast={() => {}}>
        <sphereGeometry args={[1, 24, 14]} />
        <shaderMaterial
          ref={skyMaterial}
          side={BackSide}
          depthWrite={false}
          depthTest={false}
          uniforms={uniforms}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </mesh>
      <hemisphereLight args={['#c3cced', '#796050', 1.55]} />
      <primitive object={target} />
      <directionalLight
        name="Exterior light"
        target={target}
        position={[-25, 26, 30]}
        intensity={2.2}
        color="#ffdfc5"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-23}
        shadow-camera-right={23}
        shadow-camera-top={18}
        shadow-camera-bottom={-19}
        shadow-camera-near={3}
        shadow-camera-far={76}
        shadow-normalBias={0.025}
      />
    </>
  )
}
