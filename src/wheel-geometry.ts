export const pointerAngle = -90

export function segmentAngle(index: number, count: number) {
  return pointerAngle + (360 * index) / count
}

export function landingRotation(index: number, count: number) {
  const offset = (pointerAngle - segmentAngle(index, count) + 360) % 360
  return 360 * 5 + offset
}
