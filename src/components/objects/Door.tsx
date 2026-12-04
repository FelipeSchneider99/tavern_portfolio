import { CuboidCollider, RigidBody, useBeforePhysicsStep } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef } from 'react'
import { Shape } from 'three'
import type { Group, Vector3Tuple } from 'three'
import { tavernDoorway } from '../../data/tavernModel'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { openDoor } from '../../systems/DoorController'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'
import { Block } from '../environment/Block'

const edgeClearance = 0.015
const hingeX = -tavernDoorway.width / 2 + edgeClearance
const leafWidth = tavernDoorway.width - 2 * edgeClearance
const plankWidth = leafWidth / 6
const extrusion = { depth: 0.095, bevelEnabled: false }
const hingePosition: Vector3Tuple = [hingeX, edgeClearance, -0.05]

function archHeight(x: number) {
  const arch = tavernDoorway.arch
  const right = arch.findIndex(([pointX]) => pointX >= x)
  const [leftX, leftY] = arch[right - 1]
  const [rightX, rightY] = arch[right]
  return leftY + (rightY - leftY) * (x - leftX) / (rightX - leftX) - 2 * edgeClearance
}

const planks = Array.from({ length: 6 }, (_, index) => {
  const left = index * plankWidth + 0.003
  const right = (index + 1) * plankWidth - 0.003
  const shape = new Shape()
  shape.moveTo(left, 0)
  shape.lineTo(right, 0)
  shape.lineTo(right, archHeight(hingeX + right))
  for (const [x, y] of [...tavernDoorway.arch].reverse()) {
    if (x > hingeX + left && x < hingeX + right) shape.lineTo(x - hingeX, y - 2 * edgeClearance)
  }
  shape.lineTo(left, archHeight(hingeX + left))
  shape.closePath()
  return shape
})

const leafCollisionHeight = Math.min(archHeight(hingeX), archHeight(hingeX + leafWidth)) / 2

export function Door({
  state,
  dispatch,
}: {
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
}) {
  const hinge = useRef<Group>(null)
  const body = useRef<RapierRigidBody>(null)
  const reducedMotion = useReducedMotion()

  useBeforePhysicsStep(() => {
    if (hinge.current) body.current?.setNextKinematicRotation(hinge.current.quaternion)
  })

  useEffect(() => {
    if (state !== 'DOOR_OPENING' || !hinge.current) return

    const tween = openDoor(hinge.current.rotation, reducedMotion ? 0 : 1.15, () => {
      dispatch('DOOR_OPENED')
    })
    return () => { tween.kill() }
  }, [dispatch, reducedMotion, state])

  return (
    <group position={hingePosition}>
      <RigidBody ref={body} type="kinematicPosition" colliders={false}>
        <CuboidCollider
          args={[leafWidth / 2, leafCollisionHeight, extrusion.depth / 2]}
          position={[leafWidth / 2, leafCollisionHeight, extrusion.depth / 2]}
        />
      </RigidBody>
      <group ref={hinge}>
        {planks.map((shape, index) => (
          <mesh key={shape.uuid} castShadow receiveShadow>
            <extrudeGeometry args={[shape, extrusion]} />
            <meshStandardMaterial color={index % 2 ? '#392119' : '#512c1e'} roughness={0.86} />
          </mesh>
        ))}
        <Block at={[leafWidth / 2, 0.47, 0.107]} size={[leafWidth - 0.07, 0.15, 0.04]} color="#291b1a" />
        <Block at={[leafWidth / 2, 2.42, 0.107]} size={[leafWidth - 0.07, 0.15, 0.04]} color="#291b1a" />
        <mesh position={[leafWidth * 0.81, 1.33, 0.15]} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[0.063, 0.012, 6, 12]} />
          <meshStandardMaterial color="#dfa766" roughness={0.4} metalness={0.65} />
        </mesh>
      </group>
    </group>
  )
}
