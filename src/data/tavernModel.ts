export const tavernModelUrl = import.meta.env.BASE_URL + 'models/interior/projeto%20taverna.glb'

// Model-space opening between the wooden jambs on the negative-Z wall.
export const tavernEntranceX = -4.88
export const tavernFrontDepth = 8.182
// The door is centered on world X = 0. Profile points run along the outer arch.
export const tavernDoorway = {
  width: 1.251,
  height: 3.106,
  depth: 0.436,
  arch: [
    [-0.875, 2.789], [-0.572, 2.926], [-0.27, 3.052], [0.032, 3.106],
    [0.334, 3.052], [0.636, 2.926], [0.938, 2.789],
  ],
}
