import { CuboidCollider, RigidBody, useBeforePhysicsStep } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef } from 'react'
import { Quaternion } from 'three'
import type { Group, Object3D, Vector3Tuple } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { rotateDoor } from '../../systems/DoorController'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'

export type DoorLeaf = {
  parts: Object3D[]
  pivot: Vector3Tuple
  colliderCenter: Vector3Tuple
  colliderHalfExtents: Vector3Tuple
}

export function Door({ leaf, state, dispatch, closing, onClosed }: {
  leaf: DoorLeaf | null
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
  closing: boolean
  onClosed: () => void
}) {
  const hinge = useRef<Group>(null)
  const body = useRef<RapierRigidBody>(null)
  const rotation = useRef(new Quaternion())
  const reducedMotion = useReducedMotion()
  const opening = state === 'DOOR_OPENING'

  useBeforePhysicsStep(() => {
    if (hinge.current && body.current) {
      body.current.setNextKinematicRotation(hinge.current.getWorldQuaternion(rotation.current))
    }
  })

  useEffect(() => {
    if (!opening && !closing) return
    const onComplete = opening ? () => dispatch('DOOR_OPENED') : onClosed
    if (!hinge.current) {
      onComplete()
      return
    }

    const tween = rotateDoor(hinge.current.rotation, opening ? Math.PI / 2 : 0, reducedMotion ? 0 : 1.15, onComplete)
    return () => { tween.kill() }
  }, [closing, dispatch, onClosed, opening, reducedMotion])

  if (!leaf) return null
  return (
    <group position={leaf.pivot}>
      <RigidBody ref={body} type="kinematicPosition" colliders={false}>
        <CuboidCollider args={leaf.colliderHalfExtents} position={leaf.colliderCenter} />
      </RigidBody>
      <group ref={hinge} name="Tavern door hinge" userData={{ interactionDoor: true }}>
        {leaf.parts.map((part) => <primitive key={part.uuid} object={part} />)}
      </group>
    </group>
  )
}
