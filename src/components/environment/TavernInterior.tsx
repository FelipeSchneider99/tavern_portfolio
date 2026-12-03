import { useGLTF } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import { useEffect, useMemo } from 'react'
import { Box3, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three'
import type { Mesh, Object3D, Vector3Tuple } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { getNpcId } from '../../data/npcDialogues'
import { tavernEntranceX, tavernFrontDepth, tavernModelUrl } from '../../data/tavernModel'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { CandleFlame } from './CandleFlame'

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

export function TavernInterior({ onInteract }: { onInteract: () => void }) {
  const { scene } = useGLTF(tavernModelUrl)
  const reducedMotion = useReducedMotion()
  const { model, characters, candles, floorMaterial } = useMemo(() => {
    const instance = clone(scene)
    // Ignore an authored reference plane without removing the actual floor primitive.
    instance.children.find((node) => node.userData.name === 'Plane')?.removeFromParent()
    const npcs: Object3D[] = []
    let floorMaterial: MeshStandardMaterial | undefined
    instance.traverse((object) => {
      const npcId = getNpcId(object.userData.name ?? object.name)
      if (npcId) {
        object.userData.npcId = npcId
        npcs.push(object)
      }
      const mesh = object as Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.receiveShadow = true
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
    return { model: instance, characters, candles: getCandlePositions(instance), floorMaterial }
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
        {characters.map(({ npc, collider }) => collider && (
          <CapsuleCollider
            key={npc.uuid}
            args={[collider.halfHeight, npcColliderRadius]}
            position={collider.center}
          />
        ))}
      </RigidBody>
      {characters.map(({ npc }) => <primitive key={npc.uuid} object={npc} />)}
      {candles.map(({ key, position }, index) => (
        <CandleFlame key={key} position={position} phase={index * 1.7} animated={!reducedMotion} />
      ))}
    </group>
  )
}
