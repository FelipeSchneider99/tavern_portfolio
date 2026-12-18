import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Box3, Quaternion, Vector3 } from 'three'
import type { Object3D } from 'three'
import type { TavernAudio } from '../../systems/TavernAudio'

export function TavernSound({ audio }: { audio: RefObject<TavernAudio | null> }) {
  const elapsed = useRef(0)
  const ryu = useRef<Object3D | undefined>(undefined)
  const emitter = useRef<Object3D | undefined>(undefined)
  const vectors = useMemo(() => ({
    position: new Vector3(),
    forward: new Vector3(),
    up: new Vector3(),
    source: new Vector3(),
    fallbackSource: new Vector3(),
    orientation: new Quaternion(),
  }), [])

  useFrame(({ camera, scene }, delta) => {
    if (!audio.current) return
    elapsed.current += delta
    if (elapsed.current < 1 / 30) return
    elapsed.current = 0

    if (!ryu.current) {
      ryu.current = scene.getObjectByName('Ryu')
      emitter.current = ryu.current?.getObjectByName('Ocarina') ?? ryu.current?.getObjectByName('head')
      if (ryu.current && !emitter.current) {
        const bounds = new Box3().setFromObject(ryu.current, true)
        bounds.getCenter(vectors.fallbackSource)
        vectors.fallbackSource.setY(bounds.max.y - (bounds.max.y - bounds.min.y) * 0.18)
        ryu.current.worldToLocal(vectors.fallbackSource)
      }
    }
    const { position, forward, up, source, orientation } = vectors
    camera.getWorldPosition(position)
    camera.getWorldDirection(forward)
    up.set(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(orientation))
    if (ryu.current) {
      if (emitter.current) emitter.current.getWorldPosition(source)
      else ryu.current.localToWorld(source.copy(vectors.fallbackSource))
    }
    audio.current.updateSpatial(position, forward, up, ryu.current ? source : null)
  })

  return null
}
