export const tavernModelUrl = import.meta.env.BASE_URL + 'models/interior/projeto%20taverna.glb'

// Model-space opening between the wooden jambs on the negative-Z wall.
export const tavernEntranceX = -4.88
export const tavernFrontDepth = 8.182
// The front threshold is centered on world X = 0.
export const tavernDoorway = {
  width: 1.251,
  height: 3.106,
  depth: 0.436,
}

export const tavernDoorNodes = { leaf: 'Plane.054', detail: 'Plane.055', material: 'Material.007' }
export type CatThoughtText = 'miau' | 'prrrrr'
export type CatVoice = 'tofu-meow' | 'gatao-meow' | 'purr'
export const tavernCats = new Map<string, { thought: CatThoughtText; voice: CatVoice }>([
  ['Tofu', { thought: 'miau', voice: 'tofu-meow' }],
  ['Gatao', { thought: 'miau', voice: 'gatao-meow' }],
  ['Shoyu', { thought: 'prrrrr', voice: 'purr' }],
])

export function getTavernCatId(name: string) {
  const baseName = name.replace(/\.\d{3}$/, '')
  const id = baseName === 'Shoyo' ? 'Shoyu' : baseName
  return tavernCats.has(id) ? id : undefined
}

export const tavernDoorStopZ = 2.8

export function tavernPathX(z: number) {
  return Math.sin(z * 0.126) * 1.1 * Math.min(1, Math.max(0, (z - tavernDoorStopZ) / 3.5))
}

// Positions follow the GLB's local axes, before the scene group turns it around.
type WindowPane = {
  id: string
  node: string
  at: [number, number, number]
  width: number
  height: number
  yaw: number
  shutter: boolean
}

const bayProfile = [
  [3.962, 12.75], [3.966, 13.828], [4.638, 14.205],
  [7.482, 14.205], [8.15, 13.83], [8.155, 12.75],
]

export const tavernWindows: WindowPane[] = [
  { id: 'front-left', node: 'Cube.058', at: [2.15, 2.325, -13.19], width: 1.08, height: 1.90, yaw: 0, shutter: true },
  { id: 'front-center', node: 'Cube.054', at: [5.945, 2.325, -13.19], width: 1.08, height: 1.90, yaw: 0, shutter: true },
  { id: 'front-right', node: 'Cube.059', at: [9.68, 2.325, -13.19], width: 1.08, height: 1.90, yaw: 0, shutter: true },
  { id: 'side-left', node: 'Cube.049', at: [-12.69, 2.188, 2.03], width: 1.74, height: 1.82, yaw: Math.PI / 2, shutter: false },
  { id: 'side-right', node: 'Cube.051', at: [12.66, 2.061, -6.057], width: 1.71, height: 1.82, yaw: Math.PI / 2, shutter: false },
  ...bayProfile.slice(1).map(([x, z], index): WindowPane => {
    const [previousX, previousZ] = bayProfile[index]
    return {
      id: `bay-${index}`, node: 'Cube.036', at: [(previousX + x) / 2, 2.253, (previousZ + z) / 2],
      width: Math.hypot(x - previousX, z - previousZ), height: 1.65,
      yaw: Math.atan2(previousZ - z, x - previousX), shutter: false,
    }
  }),
]
