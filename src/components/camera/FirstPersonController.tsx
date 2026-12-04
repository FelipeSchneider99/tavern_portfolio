import { useFrame, useThree } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier } from '@react-three/rapier'
import type { RapierCollider, RapierRigidBody } from '@react-three/rapier'
import { useEffect, useRef } from 'react'
import { Euler, MathUtils, Vector3 } from 'three'
import { usePointerLook } from '../../hooks/usePointerLook'
import { explorationStart } from '../../systems/EntrySequence'
import { movementKeys } from '../../systems/InteractionSystem'

const walkSpeed = 2.45
const sprintMultiplier = 2
const bodyStart: [number, number, number] = [explorationStart[0], 0.8, explorationStart[2]]
const eyeOffset = explorationStart[1] - bodyStart[1]

export function FirstPersonController({ active }: { active: boolean }) {
  const { world } = useRapier()
  const { camera, gl } = useThree()
  const body = useRef<RapierRigidBody>(null)
  const collider = useRef<RapierCollider>(null)
  const controller = useRef<ReturnType<typeof world.createCharacterController>>(null)
  const keys = useRef(new Set<string>())
  const angles = useRef(new Euler(0, 0, 0, 'YXZ'))
  const movement = useRef(new Vector3())
  const fallSpeed = useRef(0)

  usePointerLook(gl.domElement, active, angles)

  useEffect(() => {
    const character = world.createCharacterController(0.035)
    // The tallest riser in the exported stairs is about 0.20 m.
    character.enableAutostep(0.23, 0.25, false)
    character.enableSnapToGround(0.2)
    controller.current = character
    return () => {
      controller.current = null
      world.removeCharacterController(character)
    }
  }, [world])

  useEffect(() => {
    if (!active) return

    function onKeyDown(event: KeyboardEvent) {
      if (!movementKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      keys.current.add(event.code)
    }
    function onKeyUp(event: KeyboardEvent) {
      keys.current.delete(event.code)
    }
    function clearKeys() {
      keys.current.clear()
    }
    function onPointerLockChange() {
      if (document.pointerLockElement !== gl.domElement) clearKeys()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    document.addEventListener('pointerlockchange', onPointerLockChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      document.removeEventListener('pointerlockchange', onPointerLockChange)
      clearKeys()
    }
  }, [active, gl])

  useBeforePhysicsStep(() => {
    if (!active || !body.current || !collider.current || !controller.current) return

    const step = world.timestep
    const pressed = keys.current
    const rotation = angles.current
    rotation.y += (Number(pressed.has('ArrowLeft')) - Number(pressed.has('ArrowRight'))) * step * 1.7
    const x = Number(pressed.has('KeyD')) - Number(pressed.has('KeyA'))
    const z = Number(pressed.has('KeyS') || pressed.has('ArrowDown')) - Number(pressed.has('KeyW') || pressed.has('ArrowUp'))
    const speed = walkSpeed * (pressed.has('ShiftLeft') ? sprintMultiplier : 1)
    const distance = step * speed / Math.max(1, Math.hypot(x, z))
    const sin = Math.sin(rotation.y)
    const cos = Math.cos(rotation.y)
    fallSpeed.current = Math.max(fallSpeed.current + world.gravity.y * step, -12)
    const direction = movement.current.set(
      (x * cos + z * sin) * distance,
      fallSpeed.current * step,
      (z * cos - x * sin) * distance,
    )
    const position = body.current.translation()

    controller.current.computeColliderMovement(collider.current, direction)
    const corrected = controller.current.computedMovement()
    if (controller.current.computedGrounded()) fallSpeed.current = 0
    body.current.setNextKinematicTranslation({
      x: position.x + corrected.x,
      y: position.y + corrected.y,
      z: position.z + corrected.z,
    })
  })

  useFrame((_, delta) => {
    if (!active || !body.current) return

    const position = body.current.translation()
    const eyeHeight = MathUtils.damp(camera.position.y, position.y + eyeOffset, 18, delta)
    camera.position.set(position.x, eyeHeight, position.z)
    camera.rotation.copy(angles.current)
  })

  return (
    <RigidBody ref={body} type="kinematicPosition" position={bodyStart} colliders={false}>
      <CapsuleCollider ref={collider} args={[0.46, 0.27]} />
    </RigidBody>
  )
}
