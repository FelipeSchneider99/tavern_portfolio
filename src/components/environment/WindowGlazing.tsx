import { DoubleSide } from 'three'
import { tavernWindows } from '../../data/tavernModel'

export const windowTint = '#a6bacd'
export const windowOpacity = 0.16

export function WindowGlazing({ windows }: { windows: typeof tavernWindows }) {
  return windows.map(({ node, at, width, height, yaw, shutter }) => (
    <group key={node} name={`Glazing ${node}`} position={at} rotation={[0, yaw, 0]}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={windowTint} side={DoubleSide} transparent opacity={windowOpacity} depthWrite={false} />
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
