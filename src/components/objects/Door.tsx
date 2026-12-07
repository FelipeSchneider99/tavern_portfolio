import { CuboidCollider, RigidBody, useBeforePhysicsStep } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef } from 'react'
import { Quaternion } from 'three'
import type { Group, Object3D, Vector3Tuple } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { openDoor } from '../../systems/DoorController'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'

export type DoorLeaf = {
  parts: Object3D[]
  pivot: Vector3Tuple
  colliderCenter: Vector3Tuple
  colliderHalfExtents: Vector3Tuple
}

export function Door({ leaf, state, dispatch }: {
  leaf: DoorLeaf | null
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
}) {
  const hinge = useRef<Group>(null)
  const body = useRef<RapierRigidBody>(null)
  const rotation = useRef(new Quaternion())
  const reducedMotion = useReducedMotion()

  useBeforePhysicsStep(() => {
    if (hinge.current && body.current) {
      body.current.setNextKinematicRotation(hinge.current.getWorldQuaternion(rotation.current))
    }
  })

  useEffect(() => {
    if (state !== 'DOOR_OPENING') return
    if (!hinge.current) {
      dispatch('DOOR_OPENED')
      return
    }

    const tween = openDoor(hinge.current.rotation, reducedMotion ? 0 : 1.15, () => {
      dispatch('DOOR_OPENED')
    })
    return () => { tween.kill() }
  }, [dispatch, reducedMotion, state])

  if (!leaf) return null
  return (
    <group position={leaf.pivot}>
      <RigidBody ref={body} type="kinematicPosition" colliders={false}>
        <CuboidCollider args={leaf.colliderHalfExtents} position={leaf.colliderCenter} />
      </RigidBody>
      <group ref={hinge} name="Tavern door hinge">
        {leaf.parts.map((part) => <primitive key={part.uuid} object={part} />)}
      </group>
    </group>
  )
}
