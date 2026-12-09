import { DoubleSide } from 'three'
import { tavernWindows } from '../../data/tavernModel'

export function WindowGlazing({ windows }: { windows: typeof tavernWindows }) {
  return windows.map(({ id, at, width, height, yaw, shutter }) => (
    <group key={id} name={`Glazing ${id}`} position={at} rotation={[0, yaw, 0]}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#a6bacd" side={DoubleSide} transparent opacity={0.14} depthWrite={false} />
      </mesh>
      {shutter && (
        <>
          <mesh>
            <boxGeometry args={[0.07, height, 0.1]} />
            <meshStandardMaterial color="#62402e" roughness={0.88} />
          </mesh>
          <mesh>
            <boxGeometry args={[width, 0.064, 0.1]} />
            <meshStandardMaterial color="#62402e" roughness={0.88} />
          </mesh>
        </>
      )}
    </group>
  ))
}
