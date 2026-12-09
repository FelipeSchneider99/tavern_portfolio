import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Object3D } from 'three'
import type { InstancedMesh, PointLight, ShaderMaterial, Vector3Tuple } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const tongues = [
  [-0.22, -0.58, 0.64, 0.48], [0.14, -0.38, 0.92, 0.61],
  [-0.12, -0.19, 0.78, 0.60], [0.23, 0.06, 1.18, 0.65],
  [-0.15, 0.19, 0.92, 0.56], [0.13, 0.42, 0.82, 0.59],
  [-0.13, 0.57, 0.64, 0.48], [0.03, -0.07, 1.31, 0.51],
]

const flameVertex = `
  uniform float time;
  varying float height;
  varying float seed;
  varying float rim;
  varying vec3 surface;

  void main() {
    vec3 p = position;
    height = p.y;
    seed = instanceMatrix[3].x * 13.0 + instanceMatrix[3].z * 9.0;
    surface = p;
    float grow = 0.88 + 0.15 * sin(time * 7.1 + seed) + 0.11 * sin(time * 13.0 - seed);
    float rise = p.y * p.y;
    p.x += rise * (0.38 * sin(p.y * 5.0 - time * 7.0 + seed)
                 + 0.11 * sin(time * 15.0 + seed));
    p.z += rise * 0.35 * cos(p.y * 6.0 - time * 7.7 + seed);
    p.y *= grow;
    vec4 view = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vec3 n = normalize(mat3(modelViewMatrix * instanceMatrix) * normal);
    rim = abs(dot(n, normalize(-view.xyz)));
    gl_Position = projectionMatrix * view;
  }
`

const flameFragment = `
  uniform float time;
  varying float height;
  varying float seed;
  varying float rim;
  varying vec3 surface;

  void main() {
    float roll = sin(surface.x * 14.0 + surface.z * 11.0 + height * 21.0 - time * 12.0 + seed);
    roll += 0.36 * sin(surface.z * 24.0 - height * 31.0 + time * 17.0);
    float heat = clamp(1.0 - height + roll * 0.09, 0.0, 1.0);
    vec3 color = mix(vec3(1.55, 0.06, 0.008), vec3(3.0, 0.55, 0.035), smoothstep(0.12, 0.58, heat));
    color = mix(color, vec3(3.25, 1.75, 0.44), smoothstep(0.43, 0.97, heat));
    float edge = smoothstep(0.03, 0.79, rim);
    float alpha = edge * smoothstep(0.0, 0.11, height) * (1.0 - smoothstep(0.48, 1.0, height));
    gl_FragColor = vec4(color, alpha * (0.31 + roll * 0.08));
  }
`

const emberVertex = `
  uniform float time;
  varying float heat;

  void main() {
    float age = fract(time * (0.46 + position.z * 0.37) + position.y);
    vec3 p = vec3(
      position.x * 0.62 + age * 0.35 * sin(position.y * 24.0 + age * 4.5),
      0.12 + age * (0.78 + position.z * 0.8),
      (position.z - 0.5) * 1.48 + age * 0.29 * cos(position.y * 31.0 + age * 5.0)
    );
    heat = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.25, 1.0, age));
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((7.0 + 6.0 * position.y) * heat / -view.z, 1.0, 4.0);
  }
`

const emberFragment = `
  varying float heat;
  void main() {
    float glow = 1.0 - smoothstep(0.1, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(2.1, 0.90 * heat, 0.12, glow * heat);
  }
`

const sparks = new Float32Array(Array.from({ length: 28 }, (_, index) => [
  Math.sin(index * 13.79) * 0.56,
  (index * 0.618033) % 1,
  (0.22 + index * 0.414214) % 1,
]).flat())

export function HearthEffects({ position }: { position: Vector3Tuple }) {
  const flames = useRef<InstancedMesh>(null)
  const flameMaterial = useRef<ShaderMaterial>(null)
  const emberMaterial = useRef<ShaderMaterial>(null)
  const flicker = useRef<PointLight>(null)
  const elapsed = useRef(0.83)
  const reducedMotion = useReducedMotion()
  const uniforms = useMemo(() => ({ time: { value: 0.83 } }), [])

  useLayoutEffect(() => {
    const mesh = flames.current
    if (!mesh) return
    const transform = new Object3D()
    tongues.forEach(([x, z, height, width], index) => {
      transform.position.set(x, 0, z)
      transform.scale.set(width * 0.92, height, width)
      transform.rotation.y = index * 1.5
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  useFrame((_, delta) => {
    if (reducedMotion) return
    const time = elapsed.current += Math.min(delta, 0.07)
    if (flameMaterial.current) flameMaterial.current.uniforms.time.value = time
    if (emberMaterial.current) emberMaterial.current.uniforms.time.value = time
    if (flicker.current) {
      flicker.current.intensity = 17 + 3.2 * Math.sin(time * 6.4) + 1.9 * Math.sin(time * 10.1)
      flicker.current.distance = 5 + 0.34 * Math.sin(time * 4.8)
    }
  })

  return (
    <group name="Hearth effects" position={position}>
      <mesh position={[0.13, -0.107, 0.02]} scale={[0.51, 0.083, 0.8]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#45171a" emissive="#c54c12" emissiveIntensity={0.7} roughness={1} />
      </mesh>
      <instancedMesh name="Hearth flames" ref={flames} args={[undefined, undefined, tongues.length]} renderOrder={1}>
        <cylinderGeometry args={[0.006, 0.48, 1, 9, 9, true]} onUpdate={(geometry) => {
          if (!geometry.userData.baseAtZero) {
            geometry.translate(0, 0.5, 0)
            geometry.userData.baseAtZero = true
          }
        }} />
        <shaderMaterial ref={flameMaterial} uniforms={uniforms} vertexShader={flameVertex} fragmentShader={flameFragment}
          transparent depthWrite={false} blending={AdditiveBlending} />
      </instancedMesh>
      <points name="Hearth embers" frustumCulled={false} renderOrder={2}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparks, 3]} />
        </bufferGeometry>
        <shaderMaterial ref={emberMaterial} uniforms={uniforms} vertexShader={emberVertex} fragmentShader={emberFragment}
          transparent depthWrite={false} blending={AdditiveBlending} />
      </points>
      <pointLight
        ref={flicker}
        name="Hearth light"
        position={[-0.52, 0.55, -0.08]}
        color="#ff853f"
        intensity={17}
        distance={5}
      />
    </group>
  )
}
