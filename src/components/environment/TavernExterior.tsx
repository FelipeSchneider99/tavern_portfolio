import { useLayoutEffect, useRef } from 'react'
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Object3D } from 'three'
import type { BufferGeometry, InstancedMesh, Vector3Tuple } from 'three'
import { tavernPathX } from '../../data/tavernModel'

type Piece = { at: Vector3Tuple; size: Vector3Tuple; tint: string; yaw?: number }

const blocks: Piece[] = []
const roofs: Piece[] = []
const trees: Piece[] = []

function cottage(x: number, z: number, yaw: number, width: number, height: number, tint: string, roof: string) {
  const depth = width * 0.86
  const put = (pieces: Piece[], at: Vector3Tuple, size: Vector3Tuple, tint: string) => {
    const [side, y, front] = at
    pieces.push({
      at: [x + side * Math.cos(yaw) + front * Math.sin(yaw), y, z - side * Math.sin(yaw) + front * Math.cos(yaw)],
      size, tint, yaw,
    })
  }

  put(blocks, [0, height / 2, 0], [width, height, depth], tint)
  put(roofs, [0, height - 0.12, 0], [(width + 0.75) / Math.sqrt(3), width * 0.54, depth + 0.7], roof)
  put(blocks, [width * 0.24, height + width * 0.32, -0.27], [0.53, width * 0.6, 0.61], '#5c4b4b')

  for (const y of [0.18, height - 0.17]) {
    put(blocks, [0, y, 0], [width + 0.09, 0.19, depth + 0.09], '#504040')
  }
  for (const sign of [-1, 1]) {
    put(blocks, [sign * (width / 2 - 0.1), height / 2, 0], [0.18, height, depth + 0.08], '#504040')
    for (const front of [-1, 1]) {
      put(blocks, [sign * width * 0.27, height * 0.66, front * depth / 2], [0.72, 0.84, 0.09], '#4e3b37')
      put(blocks, [sign * width * 0.27, height * 0.66, front * (depth / 2 + 0.06)], [0.48, 0.58, 0.04], '#e4a660')
      put(blocks, [sign * (width / 2 + 0.04), height * 0.67, front * depth * 0.22], [0.08, 0.67, 0.6], '#c99762')
    }
  }
  put(blocks, [0, 0.88, depth / 2 + 0.02], [0.75, 1.8, 0.12], '#483531')
}

cottage(-25, 13, 0.26, 5.9, 3.7, '#93806d', '#654750')
cottage(-23, -2, -0.15, 4.7, 3.3, '#aa917c', '#64505b')
cottage(-28, -17, 0.47, 6.3, 4.1, '#89796d', '#584b58')
cottage(15, 8, -0.24, 5.2, 3.8, '#aa8d73', '#6e4d54')
cottage(18, -7, -0.66, 5.1, 3.4, '#89786f', '#5d5363')
cottage(15, -24, 0.25, 6.1, 4.4, '#9a8171', '#655363')
cottage(-17, -31, 0.38, 5.7, 3.6, '#887b75', '#5d5364')
cottage(-4, -35, 0.15, 6.5, 4.2, '#a48b78', '#654b59')
cottage(-28, 31, -0.22, 5.4, 3.3, '#8f7770', '#634b57')
cottage(-18, 42, Math.PI + 0.25, 5.6, 4.3, '#a88f7a', '#684b54')
cottage(-17.5, 33, Math.PI - 0.25, 5.2, 3.6, '#968578', '#5b5060')
cottage(16, 43, Math.PI + 0.26, 6.4, 4.1, '#a58a76', '#6b4c55')
cottage(24, 28, -0.2, 6.4, 4.3, '#8f7c70', '#5c4e5d')

const treePositions: Array<[number, number, number]> = [
  [-22, 5, 5.2], [-27, 7, 7], [-28, 22, 6], [-22, 24, 4.1], [-35, 12, 6.6],
  [-22, -11, 5.9], [-24, -28, 6.1], [-31, -24, 7.3], [-30, -32, 5.2],
  [12, 1, 4.3], [19, 2, 6.4], [15, 16, 5.5], [22, 18, 6.6], [29, 18, 6.1],
  [15, -14, 4.8], [21, -17, 5.3], [23, -29, 6.1], [6, -29, 5.4],
  [1, -33, 5.2], [-10, -32, 6.1], [-13, 37, 5.4], [-23, 37, 6.3], [9, 35, 4.3],
]

for (const [index, [x, z, h]] of treePositions.entries()) {
  blocks.push({ at: [x, h * 0.23, z], size: [h * 0.075, h * 0.46, h * 0.075], tint: '#574346' })
  trees.push(
    { at: [x, h * 0.53, z], size: [h * 0.24, h * 0.59, h * 0.24], tint: '#465653', yaw: index },
    { at: [x, h * 0.75, z], size: [h * 0.17, h * 0.53, h * 0.17], tint: '#556762', yaw: index + 0.4 },
  )
}

for (const [x, z, w, h] of [
  [-52, -28, 32, 13], [-61, 19, 31, 16], [-38, -58, 42, 18], [2, -65, 34, 13], [37, -59, 35, 18],
  [56, -30, 30, 16], [65, 5, 28, 18], [47, 51, 38, 18], [-22, 69, 43, 15],
]) {
  trees.push({ at: [x, -1, z], size: [w, h * 2, w], tint: '#5f606b', yaw: x })
}

for (let index = 0; index < 60; index++) {
  const z = 0.65 + index * 1.11
  const x = tavernPathX(z)
  for (let lane = -1; lane <= 1; lane++) {
    blocks.push({
      at: [x + lane * 0.69, -0.058, z + Math.sin(index * 3.3 + lane * 5) * 0.17],
      size: [0.59 + 0.07 * Math.sin(index), 0.11, 0.82 - 0.1 * Math.cos(index * 2 + lane)],
      tint: ['#6f625c', '#7d6d62', '#675c5a'][(index + lane + 3) % 3],
      yaw: Math.sin(index * 1.4 + lane) * 0.21,
    })
  }
}

function shadeFaces(geometry: BufferGeometry) {
  const normals = geometry.getAttribute('normal')
  const colors = []
  for (let index = 0; index < normals.count; index++) {
    const shade = 0.54 + Math.max(0, normals.getY(index)) * 0.3
      + Math.max(0, normals.getZ(index)) * 0.2 + Math.max(0, normals.getX(index)) * 0.11
    colors.push(shade, shade, shade)
  }
  geometry.setAttribute('color', normals.clone().copyArray(colors))
  return geometry
}

const box = shadeFaces(new BoxGeometry())
const roof = shadeFaces(new CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2).translate(0, 0.5, 0))
const cone = shadeFaces(new ConeGeometry(1, 1, 5))

function VillageBatch({ geometry, pieces }: { geometry: BufferGeometry; pieces: Piece[] }) {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const batch = mesh.current
    if (!batch) return
    const transform = new Object3D()
    const color = new Color()
    pieces.forEach(({ at, size, tint, yaw = 0 }, index) => {
      transform.position.set(...at)
      transform.scale.set(...size)
      transform.rotation.y = yaw
      transform.updateMatrix()
      batch.setMatrixAt(index, transform.matrix)
      batch.setColorAt(index, color.set(tint))
    })
    batch.instanceMatrix.needsUpdate = true
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true
    batch.computeBoundingSphere()
  }, [pieces])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, pieces.length]}>
      <meshBasicMaterial vertexColors />
    </instancedMesh>
  )
}

export function TavernExterior() {
  return (
    <group name="Village backdrop">
      <mesh position={[0, -0.114, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#4c4948" roughness={1} />
      </mesh>
      <VillageBatch geometry={box} pieces={blocks} />
      <VillageBatch geometry={roof} pieces={roofs} />
      <VillageBatch geometry={cone} pieces={trees} />
    </group>
  )
}
