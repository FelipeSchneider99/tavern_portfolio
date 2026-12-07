import { useMemo } from 'react'
import { BackSide, Color, Object3D } from 'three'

const horizon = '#807582'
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

  void main() {
    vec3 ray = normalize(direction);
    vec3 sky = mix(horizon, zenith, smoothstep(0.015, 0.65, ray.y));
    float glow = pow(max(dot(ray, normalize(vec3(0.65, 0.11, -0.75))), 5.0);
    sky = mix(sky, twilight, glow * exp(-max(ray.y, 0.0) * 4.5) * 0.75);
    gl_FragColor = vec4(sky, 1.0);
  }
`

export function Lighting() {
  const { target, uniforms } = useMemo(() => {
    const target = new Object3D()
    target.position.set(-5.0, 5.6, -5.0)
    return {
      target,
      uniforms: {
        horizon: { value: new Color(horizon) },
        zenith: { value: new Color('#27283e') },
        twilight: { value: new Color('#dba287') },
      },
    }
  }, [])

  return (
    <>
      <color attach="background" args={[horizon]} />
      <fogExp2 attach="fog" args={[horizon, 0.011]} />
      <mesh name="Twilight sky" frustumCulled={false} renderOrder={-100} raycast={() => {}}>
        <sphereGeometry args={[1, 24, 14]} />
        <shaderMaterial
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
      <pointLight position={[0, 2.65, 0.12]} color="#ffb56d" intensity={16} distance={5} />
    </>
  )
}
