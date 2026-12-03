import type { Vector3Tuple } from 'three'

export function Block({
  at,
  size,
  color,
  glow,
}: {
  at: Vector3Tuple
  size: Vector3Tuple
  color: string
  glow?: string
}) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive={glow} emissiveIntensity={0.8} roughness={0.86} />
    </mesh>
  )
}
