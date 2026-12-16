export function tavernGroundY(x: number, z: number) {
  // The model and door threshold sit on a level crest. The approach climbs
  // more gradually than the slopes beside the tavern.
  const side = Math.max(0, Math.abs(x + 4.8) - 17) / 29
  const slopeLength = z >= -8 ? 82 : 27
  const end = Math.max(0, Math.abs(z + 8) - 16) / slopeLength
  const distance = Math.hypot(side, end)
  const slope = Math.min(distance, 1)
  const drop = slope * slope * (3 - 2 * slope)
  const undulation = Math.min(1, distance * distance) * Math.sin(x * 0.13 + 0.8) * Math.cos(z * 0.11) * 1.15
  return -0.114 - 10.5 * drop + undulation
}
