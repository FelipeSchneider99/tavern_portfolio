import { useLayoutEffect, useRef } from 'react'
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, Object3D, PlaneGeometry } from 'three'
import type { BufferGeometry, InstancedMesh, Vector3Tuple } from 'three'
import { tavernPathX } from '../../data/tavernModel'
import { tavernGroundY } from '../../data/tavernTerrain'

type Piece = { at: Vector3Tuple; size: Vector3Tuple; tint: string; yaw?: number; pitch?: number }

const blocks: Piece[] = []
const roofs: Piece[] = []
const trees: Piece[] = []

function cottage(x: number, z: number, yaw: number, width: number, height: number, tint: string, roof: string) {
  const depth = width * 0.86
  const ground = tavernGroundY(x, z) - 0.28
  const windowY = height * (height >= 6 ? 0.83 : 0.66)
  const put = (pieces: Piece[], at: Vector3Tuple, size: Vector3Tuple, tint: string) => {
    const [side, y, front] = at
    pieces.push({
      at: [x + side * Math.cos(yaw) + front * Math.sin(yaw), ground + y, z - side * Math.sin(yaw) + front * Math.cos(yaw)],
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
      put(blocks, [sign * width * 0.27, windowY, front * depth / 2], [0.72, 0.84, 0.09], '#4e3b37')
      put(blocks, [sign * width * 0.27, windowY, front * (depth / 2 + 0.06)], [0.48, 0.58, 0.04], '#e4a660')
      put(blocks, [sign * (width / 2 + 0.04), windowY, front * depth * 0.22], [0.08, 0.67, 0.6], '#c99762')
    }
  }
  put(blocks, [0, 0.88, depth / 2 + 0.02], [0.75, 1.8, 0.12], '#483531')
}

// Keep a break between the crest and the houses. Each group is visible from
// the windows facing that slope, with the largest cottages on the upper edge.
cottage(-36, -3.6, Math.PI / 2 - 0.15, 6.2, 6.2, '#aa917c', '#64505b')
cottage(-43, 6, 0.64, 5.7, 4.6, '#93806d', '#654750')
cottage(-47, -11, 0.85, 6.3, 4.9, '#89796d', '#584b58')
cottage(24.8, -11.6, -Math.PI / 2 + 0.28, 6.1, 6.3, '#aa8d73', '#6e4d54')
cottage(35, -3, -0.66, 5.1, 4.0, '#89786f', '#5d5363')
cottage(36, -19, -1.15, 6.1, 4.8, '#9a8171', '#655363')
cottage(45, -25, -0.53, 5.7, 4.0, '#887b75', '#5d5364')
cottage(-8, 34, Math.PI - 0.16, 5.5, 4.2, '#a48b78', '#654b59')
cottage(-16.7, 41, Math.PI + 0.22, 6.4, 4.6, '#8f7770', '#634b57')
cottage(-24.5, 37, Math.PI + 0.45, 5.8, 4.1, '#93806d', '#654750')
cottage(-11, -35.8, 0.15, 6.4, 6.35, '#a58a76', '#6b4c55')
cottage(-20.5, -44, 0.28, 5.6, 4.6, '#a88f7a', '#684b54')
cottage(-3, -48, -0.25, 5.2, 4.2, '#968578', '#5b5060')
cottage(13, -53, -0.2, 6.4, 4.7, '#8f7c70', '#5c4e5d')

const treePositions: Array<[number, number, number]> = [
  [-27, 6, 6.2], [-33, 9, 7], [-22, 19, 6], [-25, 29, 4.1], [-38, 13, 6.6],
  [-29, -13, 5.9], [-27, -30, 6.1], [-39, -24, 7.3], [-30, -39, 5.2],
  [16, 3, 4.3], [23, 2, 6.4], [13, 17, 5.5], [20, 24, 6.6], [29, 18, 6.1],
  [18, -14, 4.8], [24, -18, 5.3], [26, -30, 6.1], [11, -31, 5.4],
  [1, -37, 5.2], [-5, -32, 6.1], [-4, 43, 5.4], [-28, 44, 6.3], [11, 39, 4.3],
]

for (const [index, [x, z, h]] of treePositions.entries()) {
  const ground = tavernGroundY(x, z)
  blocks.push({ at: [x, ground + h * 0.23, z], size: [h * 0.075, h * 0.46, h * 0.075], tint: '#574346' })
  trees.push(
    { at: [x, ground + h * 0.53, z], size: [h * 0.24, h * 0.59, h * 0.24], tint: '#344952', yaw: index },
    { at: [x, ground + h * 0.75, z], size: [h * 0.17, h * 0.53, h * 0.17], tint: '#465e63', yaw: index + 0.4 },
  )
}

for (const [x, z, w, h] of [
  [-88, -48, 34, 16], [-91, 22, 29, 17], [-48, -94, 40, 22], [-6, -108, 45, 17], [49, -91, 40, 23],
  [85, -45, 34, 19], [100, 14, 34, 21], [73, 79, 38, 18], [-44, 97, 45, 18],
]) {
  trees.push({ at: [x, -11, z], size: [w, h * 2, w], tint: '#39445a', yaw: x })
}

for (let index = 0; index < 60; index++) {
  const rowZ = 0.65 + index * 1.11
  for (let lane = -1; lane <= 1; lane++) {
    const z = rowZ + Math.sin(index * 3.3 + lane * 5) * 0.17
    const x = tavernPathX(z) + lane * 0.69
    const pitch = -Math.atan(tavernGroundY(x, z + 0.5) - tavernGroundY(x, z - 0.5))
    blocks.push({
      at: [x, tavernGroundY(x, z) + 0.045, z],
      size: [0.59 + 0.07 * Math.sin(index), 0.11, 0.82 - 0.1 * Math.cos(index * 2 + lane)],
      tint: ['#6f625c', '#7d6d62', '#675c5a'][(index + lane + 3) % 3],
      yaw: Math.sin(index * 1.4 + lane) * 0.21, pitch,
    })
  }
}

for (let index = 0; index < 52; index++) {
  const z = 10 + index * 0.86 + 1.6 * Math.sin(index * 2.1)
  const offset = 2.1 + 11 * (0.5 + 0.5 * Math.sin(index * 4.81))
  const x = tavernPathX(z) + (index % 2 === 0 ? -offset : offset)
  const y = tavernGroundY(x, z)
  const width = 0.17 + 0.15 * (0.5 + 0.5 * Math.cos(index * 2.9))
  trees.push({
    at: [x, y + 0.12, z], size: [width, width * 1.55, width * 0.78],
    tint: ['#42534b', '#5a6350', '#404d45'][index % 3], yaw: index * 1.7,
  })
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

function createTerrain() {
  const geometry = new PlaneGeometry(260, 260, 76, 76).rotateX(-Math.PI / 2)
  const positions = geometry.getAttribute('position')
  const colors = []
  const meadow = new Color('#4b534e')
  const valley = new Color('#303d46')
  const color = new Color()
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const y = tavernGroundY(x, z)
    positions.setY(index, y)
    color.copy(meadow).lerp(valley, Math.min(1, Math.abs(y) / 11))
    color.multiplyScalar(0.91 + 0.09 * Math.sin(x * 0.24) * Math.sin(z * 0.33))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const terrain = createTerrain()

function VillageBatch({ geometry, pieces }: { geometry: BufferGeometry; pieces: Piece[] }) {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const batch = mesh.current
    if (!batch) return
    const transform = new Object3D()
    const color = new Color()
    pieces.forEach(({ at, size, tint, yaw = 0, pitch = 0 }, index) => {
      transform.position.set(...at)
      transform.scale.set(...size)
      transform.rotation.set(pitch, yaw, 0)
      transform.updateMatrix()
      batch.setMatrixAt(index, transform.matrix)
      batch.setColorAt(index, color.set(tint))
    })
    batch.instanceMatrix.needsUpdate = true
    if (batch.instanceColor) batch.instanceColor.needsUpdate = true
    batch.computeBoundingSphere()
  }, [pieces])

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, pieces.length]} raycast={() => {}}>
      <meshBasicMaterial vertexColors />
    </instancedMesh>
  )
}

export function TavernExterior() {
  return (
    <group name="Village backdrop">
      <mesh name="Tavern hill" geometry={terrain} receiveShadow raycast={() => {}}>
        <meshStandardMaterial vertexColors roughness={1} flatShading />
      </mesh>
      <VillageBatch geometry={box} pieces={blocks} />
      <VillageBatch geometry={roof} pieces={roofs} />
      <VillageBatch geometry={cone} pieces={trees} />
    </group>
  )
}
