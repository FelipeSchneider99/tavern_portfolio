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

export const tavernDoorNodes = { leaf: 'Plane.054', detail: 'Plane.055' }
export const tavernDoorStopZ = 2.8

export function tavernPathX(z: number) {
  return Math.sin(z * 0.126) * 1.1 * Math.min(1, Math.max(0, (z - tavernDoorStopZ) / 3.5))
}

// Positions follow the GLB's local axes, before the scene group turns it around.
export const tavernWindows = [
  { node: 'Cube.058', at: [2.154, 2.324, -13.185], width: 1.11, height: 1.93, yaw: 0, shutter: true },
  { node: 'Cube.054', at: [5.943, 2.324, -13.185], width: 1.11, height: 1.93, yaw: 0, shutter: true },
  { node: 'Cube.059', at: [9.689, 2.324, -13.185], width: 1.11, height: 1.93, yaw: 0, shutter: true },
  { node: 'Cube.049', at: [-12.69, 2.545, 2.03], width: 1.75, height: 1.84, yaw: Math.PI / 2, shutter: false },
  { node: 'Cube.051', at: [12.66, 2.51, -6.06], width: 1.75, height: 1.85, yaw: Math.PI / 2, shutter: false },
] satisfies Array<{
  node: string
  at: [number, number, number]
  width: number
  height: number
  yaw: number
  shutter: boolean
}>

export const tavernBayGlazing = 'Cube.094'
