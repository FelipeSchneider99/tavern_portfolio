import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Block } from '../components/environment/Block'
import { TavernExterior } from '../components/environment/TavernExterior'
import { tavernDoorway } from '../data/tavernModel'
import type { ExperienceState } from '../types/experience'

export function LandingScene({ state }: { state: ExperienceState }) {
  return (
    <>
      <TavernExterior />
      <RigidBody type="fixed" colliders="cuboid" position={[0, -0.051, -tavernDoorway.depth / 2]}>
        <Block at={[0, 0, 0]} size={[tavernDoorway.width, 0.1, tavernDoorway.depth + 0.02]} color="#504b48" />
      </RigidBody>
      {(state === 'EXPLORING' || state === 'INTERACTING') && (
        <CuboidCollider
          args={[tavernDoorway.width / 2 + 0.1, tavernDoorway.height / 2, 0.08]}
          position={[0, tavernDoorway.height / 2, -0.12]}
        />
      )}
    </>
  )
}
