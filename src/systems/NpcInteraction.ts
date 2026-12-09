import gsap from 'gsap'
import { Box3, Matrix4, Mesh, Quaternion, Raycaster, SkinnedMesh, Vector2, Vector3 } from 'three'
import type { Camera, Object3D, PerspectiveCamera, Vector3Tuple } from 'three'
import type { NpcId } from '../data/npcDialogues'

export type NpcTarget = { kind: 'npc'; id: NpcId; focus: Vector3Tuple }
const doorTarget = { kind: 'door' } as const
type StaticTarget = NpcTarget | { kind: 'cat' | 'paper'; id: string; focus: Vector3Tuple }
export type InteractionTarget = StaticTarget | typeof doorTarget

const interactionRange = 3
const aimRay = new Raycaster()
const screenCenter = new Vector2()
const hitPoint = new Vector3()

type InteractionVolume = { target: StaticTarget; bounds: Box3; paper?: Mesh }
type AimIndex = { targets: InteractionVolume[]; obstructions: Mesh[]; doorMeshes: Mesh[] }

const aimIndexes = new WeakMap<Object3D, AimIndex>()

export function prepareInteractionAim(scene: Object3D) {
  const index: AimIndex = { targets: [], obstructions: [], doorMeshes: [] }
  scene.updateMatrixWorld(true)

  function visit(object: Object3D) {
    if (!object.visible) return
    if (object.userData.interactionDoor) {
      object.traverseVisible((part) => {
        if (part instanceof Mesh) index.doorMeshes.push(part)
      })
    }
    const { npcId, catId, paperId } = object.userData
    if (npcId || catId || paperId) {
      // The GLB's poses are static. Skin the bounds once while loading.
      const bounds = new Box3().setFromObject(object, true)
      if (bounds.isEmpty()) return
      const focus = bounds.getCenter(new Vector3())
      if (npcId) {
        focus.y = bounds.max.y - (bounds.max.y - bounds.min.y) * 0.18
        // Keep the interaction volume around the body, excluding extended arms.
        bounds.min.x = Math.max(bounds.min.x, focus.x - 0.45)
        bounds.max.x = Math.min(bounds.max.x, focus.x + 0.45)
        bounds.min.z = Math.max(bounds.min.z, focus.z - 0.45)
        bounds.max.z = Math.min(bounds.max.z, focus.z + 0.45)
        index.targets.push({ target: { kind: 'npc', id: npcId as NpcId, focus: focus.toArray() }, bounds })
      } else if (catId) {
        focus.y = bounds.max.y + 0.14
        index.targets.push({ target: { kind: 'cat', id: catId, focus: focus.toArray() }, bounds: bounds.expandByScalar(0.04) })
      } else if (object instanceof Mesh) {
        index.targets.push({ target: { kind: 'paper', id: paperId, focus: focus.toArray() }, bounds, paper: object })
      }
      return
    }
    if (object instanceof Mesh && !(object instanceof SkinnedMesh)) index.obstructions.push(object)
    object.children.forEach(visit)
  }

  visit(scene)
  aimIndexes.set(scene, index)
  return index
}

export function findInteractionInAim(scene: Object3D, camera: Camera, canCloseDoor: boolean): InteractionTarget | null {
  const index = aimIndexes.get(scene) ?? prepareInteractionAim(scene)
  camera.updateWorldMatrix(true, false)
  aimRay.setFromCamera(screenCenter, camera)

  aimRay.far = interactionRange
  let closest: InteractionTarget | null = null
  let distance = interactionRange
  for (const candidate of index.targets) {
    const ray = aimRay.ray
    if (!ray.intersectBox(candidate.bounds, hitPoint)) continue
    const hitDistance = candidate.paper
      ? aimRay.intersectObject(candidate.paper, false)[0]?.distance ?? Infinity
      : candidate.bounds.containsPoint(ray.origin) ? 0 : ray.origin.distanceTo(hitPoint)
    if (hitDistance > distance) continue
    distance = hitDistance
    closest = candidate.target
  }

  if (canCloseDoor) {
    aimRay.far = distance
    const hit = aimRay.intersectObjects(index.doorMeshes, false)[0]
    if (hit) {
      distance = hit.distance
      closest = doorTarget
    }
  }

  if (!closest) return null
  aimRay.far = Math.max(0, distance - 0.005)
  return aimRay.intersectObjects(index.obstructions, false).length ? null : closest
}

export function focusOnNpc(
  camera: PerspectiveCamera,
  point: Vector3Tuple,
  duration: number,
  onComplete: () => void,
) {
  const initialRotation = camera.quaternion.clone()
  const initialFov = camera.fov
  const focus = new Vector3(...point)
  const matrix = new Matrix4().lookAt(camera.position, focus, camera.up)
  const targetRotation = new Quaternion().setFromRotationMatrix(matrix)
  const progress = { value: 0 }

  function update() {
    camera.quaternion.slerpQuaternions(initialRotation, targetRotation, progress.value)
    camera.fov = initialFov * (1 - 0.15 * progress.value)
    camera.updateProjectionMatrix()
  }

  const tween = gsap.to(progress, { value: 1, duration, ease: 'power2.out', onUpdate: update, onComplete })
  return () => {
    tween.kill()
    camera.quaternion.copy(initialRotation)
    camera.fov = initialFov
    camera.updateProjectionMatrix()
  }
}
