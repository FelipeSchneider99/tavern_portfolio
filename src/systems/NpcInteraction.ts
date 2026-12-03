import gsap from 'gsap'
import { Box3, Matrix4, Mesh, Quaternion, Raycaster, SkinnedMesh, Vector2, Vector3 } from 'three'
import type { Camera, Object3D, PerspectiveCamera, Vector3Tuple } from 'three'
import type { NpcId } from '../data/npcDialogues'

export type NpcTarget = { id: NpcId; focus: Vector3Tuple }

const interactionRange = 3
const aimRay = new Raycaster()
const screenCenter = new Vector2()
const hitPoint = new Vector3()

type InteractionVolume = NpcTarget & { bounds: Box3 }
type AimIndex = { targets: InteractionVolume[]; obstructions: Mesh[] }

const aimIndexes = new WeakMap<Object3D, AimIndex>()

export function prepareNpcAim(scene: Object3D) {
  const index: AimIndex = { targets: [], obstructions: [] }
  scene.updateMatrixWorld(true)

  function visit(object: Object3D) {
    if (!object.visible) return
    if (object.userData.npcId) {
      // The GLB's poses are static. Skin the bounds once while loading.
      const bounds = new Box3().setFromObject(object, true)
      if (bounds.isEmpty()) return
      const focus = bounds.getCenter(new Vector3())
      focus.y = bounds.max.y - (bounds.max.y - bounds.min.y) * 0.18
      // Keep the interaction volume around the body, excluding extended arms.
      bounds.min.x = Math.max(bounds.min.x, focus.x - 0.45)
      bounds.max.x = Math.min(bounds.max.x, focus.x + 0.45)
      bounds.min.z = Math.max(bounds.min.z, focus.z - 0.45)
      bounds.max.z = Math.min(bounds.max.z, focus.z + 0.45)
      index.targets.push({ id: object.userData.npcId as NpcId, bounds, focus: focus.toArray() })
      return
    }
    if (object instanceof Mesh && !(object instanceof SkinnedMesh)) index.obstructions.push(object)
    object.children.forEach(visit)
  }

  visit(scene)
  aimIndexes.set(scene, index)
  return index
}

export function findNpcInAim(scene: Object3D, camera: Camera): NpcTarget | null {
  const index = aimIndexes.get(scene) ?? prepareNpcAim(scene)
  camera.updateWorldMatrix(true, false)
  aimRay.setFromCamera(screenCenter, camera)

  let closest: NpcTarget | null = null
  let distance = interactionRange
  for (const target of index.targets) {
    const ray = aimRay.ray
    if (!ray.intersectBox(target.bounds, hitPoint)) continue
    const hitDistance = target.bounds.containsPoint(ray.origin) ? 0 : ray.origin.distanceTo(hitPoint)
    if (hitDistance > distance) continue
    distance = hitDistance
    closest = target
  }

  if (!closest) return null
  aimRay.far = distance
  return aimRay.intersectObjects(index.obstructions, false).length ? null : closest
}

export function findNpcIdInAim(scene: Object3D, camera: Camera): NpcId | null {
  return findNpcInAim(scene, camera)?.id ?? null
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
