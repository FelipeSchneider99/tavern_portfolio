import { useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { CapsuleCollider, CuboidCollider, RigidBody } from '@react-three/rapier'
import { useEffect, useMemo } from 'react'
import { Box3, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three'
import type { Mesh, Object3D, Vector3Tuple } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { getNpcId } from '../../data/npcDialogues'
import { getTavernCatId, tavernDoorNodes, tavernEntranceX, tavernFrontDepth, tavernModelUrl, tavernWindows } from '../../data/tavernModel'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { ExperienceEvent, ExperienceState } from '../../types/experience'
import { Door } from '../objects/Door'
import type { DoorLeaf } from '../objects/Door'
import { CandleFlame } from './CandleFlame'
import { RyuPerformance } from './RyuPerformance'
import type { RyuInteraction } from './RyuPerformance'
import { WindowGlazing } from './WindowGlazing'

const position: Vector3Tuple = [tavernEntranceX, 0, -tavernFrontDepth]
const rotation: Vector3Tuple = [0, Math.PI, 0]
const boardName = 'Bounty Board'
const npcColliderRadius = 0.34

function getCandlePositions(model: Object3D) {
  model.updateMatrixWorld(true)
  const nodes: Object3D[] = []
  let collection: Object3D | undefined
  model.traverse((object) => {
    if (!collection && object.name.toLowerCase() === 'candles') collection = object
    if ((object as Mesh).isMesh && /^Cube\.\d+$/.test(object.userData.name ?? object.name)) nodes.push(object)
  })

  if (collection) {
    nodes.length = 0
    collection.traverse((object) => {
      if ((object as Mesh).isMesh) nodes.push(object)
    })
  }

  const box = new Box3()
  const center = new Vector3()
  const size = new Vector3()
  return nodes.flatMap((node) => {
    box.setFromObject(node, true)
    if (box.isEmpty()) return []
    // The flat export names several beams Cube.xxx too. Its wax bodies are 4 × 16 × 4 cm.
    box.getSize(size)
    if (!collection && (size.x < 0.03 || size.x > 0.06 || size.z < 0.03 || size.z > 0.06
      || size.y < 0.13 || size.y > 0.20)) return []
    box.getCenter(center)
    const position: Vector3Tuple = [center.x, box.max.y + 0.006, center.z]
    return [{ key: node.uuid, position }]
  })
}

function detachNode(model: Object3D, node: Object3D) {
  if (node.parent !== model) model.attach(node)
  return node.removeFromParent()
}

function detachDoor(model: Object3D, leaf?: Object3D, detail?: Object3D): DoorLeaf | null {
  // A former door name may be reused by another mesh after exporting from Blender.
  const doorParts = [leaf, detail].filter((node): node is Mesh => {
    const mesh = node as Mesh | undefined
    return !!mesh?.isMesh && [mesh.material].flat().some((material) => material.name === tavernDoorNodes.material)
  })
  // Blender can join the leaf and the trim under the trim object's name.
  const door = doorParts[0]
  if (!door) return null
  const bounds = new Box3().setFromObject(door, true)
  if (bounds.isEmpty()) return null
  const center = bounds.getCenter(new Vector3())
  // Model-space +X becomes the left side of the doorway as seen from outside.
  const pivot = new Vector3(bounds.max.x, bounds.min.y, center.z)
  for (const part of doorParts) detachNode(model, part).position.sub(pivot)
  return {
    parts: doorParts,
    pivot: pivot.toArray(),
    colliderCenter: center.sub(pivot).toArray(),
    colliderHalfExtents: bounds.getSize(new Vector3()).multiplyScalar(0.5).toArray(),
  }
}

export function TavernInterior({ onInteract, state, dispatch, doorClosing, onDoorClosed, ryuInteraction }: {
  onInteract: () => void
  state: ExperienceState
  dispatch: (event: ExperienceEvent) => void
  doorClosing: boolean
  onDoorClosed: () => void
  ryuInteraction: RyuInteraction
}) {
  const { scene, animations } = useGLTF(tavernModelUrl)
  const reducedMotion = useReducedMotion()
  const { model, characters, candles, scenery, windows, floorMaterial, door } = useMemo(() => {
    const instance = clone(scene)
    // Ignore an authored reference plane without removing the actual floor primitive.
    instance.children.find((node) => node.userData.name === 'Plane')?.removeFromParent()
    const npcs: Object3D[] = []
    const bottles: Mesh[] = []
    let floorMaterial: MeshStandardMaterial | undefined
    const byName = new Map<string, Object3D>()
    instance.traverse((node) => byName.set(node.userData.name ?? node.name, node))
    const windows = tavernWindows.filter(({ node }) => byName.has(node))
    windows.forEach(({ node, shutter }) => {
      if (shutter) byName.get(node)?.removeFromParent()
    })

    instance.traverse((object) => {
      const name = object.userData.name ?? object.name
      const npcId = getNpcId(name)
      if (npcId) {
        object.userData.npcId = npcId
        npcs.push(object)
      }
      const catId = getTavernCatId(name)
      if (catId) object.userData.catId = catId
      const mesh = object as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
      if ([mesh.material].flat().some((material) => material.name === 'Cartazes')) mesh.userData.paperId = name
      if (!Array.isArray(mesh.material) && /^Bottle_[123]$/.test(mesh.material.name)) {
        mesh.castShadow = false
        bottles.push(mesh)
      }
      if (mesh.material instanceof MeshBasicMaterial && mesh.material.name === 'Floor') {
        const source = mesh.material
        floorMaterial ??= new MeshStandardMaterial({
          name: source.name,
          map: source.map,
          color: source.color,
          side: source.side,
          roughness: 0.92,
          emissive: source.color,
          emissiveMap: source.map,
          emissiveIntensity: 0.16,
        })
        mesh.material = floorMaterial
      }
    })
    // Keep character meshes out of the static environment colliders.
    const characters = npcs.map((npc) => {
      detachNode(instance, npc)
      npc.updateMatrixWorld(true)
      // The visible pose can be offset from the armature origin in the export.
      const bounds = new Box3().setFromObject(npc, true)
      return {
        npc,
        collider: bounds.isEmpty() ? null : {
          center: bounds.getCenter(new Vector3()).toArray(),
          halfHeight: Math.max(0, (bounds.max.y - bounds.min.y) / 2 - npcColliderRadius),
        },
      }
    })
    return {
      model: instance,
      characters,
      candles: getCandlePositions(instance),
      door: detachDoor(instance, byName.get(tavernDoorNodes.leaf), byName.get(tavernDoorNodes.detail)),
      scenery: bottles.map((bottle) => detachNode(instance, bottle)),
      windows,
      floorMaterial,
    }
  }, [scene])

  useEffect(() => () => floorMaterial?.dispose(), [floorMaterial])

  function handleClick(event: ThreeEvent<MouseEvent>) {
    let hit: Object3D | null = event.intersections[0]?.object ?? null
    while (hit && hit !== model) {
      if (hit.userData.name === boardName) {
        event.stopPropagation()
        onInteract()
        return
      }
      hit = hit.parent
    }
  }

  return (
    <group position={position} rotation={rotation}>
      <RigidBody type="fixed" colliders="trimesh">
        <primitive object={model} onClick={handleClick} />
        {windows.map(({ id, at, width, height, yaw }) => (
          <CuboidCollider key={id} args={[width / 2, height / 2, 0.035]} position={at} rotation={[0, yaw, 0]} />
        ))}
        {characters.map(({ npc, collider }) => collider && (
          <CapsuleCollider
            key={npc.uuid}
            args={[collider.halfHeight, npcColliderRadius]}
            position={collider.center}
          />
        ))}
      </RigidBody>
      <Door leaf={door} state={state} dispatch={dispatch} closing={doorClosing} onClosed={onDoorClosed} />
      <WindowGlazing windows={windows} />
      {scenery.map((item) => <primitive key={item.uuid} object={item} />)}
      {characters.map(({ npc }) => <primitive key={npc.uuid} object={npc} />)}
      <RyuPerformance npc={characters.find(({ npc }) => npc.userData.npcId === 'ryu')?.npc} clips={animations} {...ryuInteraction} />
      {candles.map(({ key, position }, index) => (
        <CandleFlame key={key} position={position} phase={index * 1.7} animated={!reducedMotion} />
      ))}
    </group>
  )
}
