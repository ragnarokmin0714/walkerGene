import type { Point } from '../core/types'

export interface Step {
  x: number
  y: number
  /** 走的方向；0 是往上 */
  heading: number
  /** 左腳是 -1，右腳是 1 */
  foot: 1 | -1
}

const SAMPLES = 24

/** 通過每一個點的平滑曲線（Catmull–Rom） */
function curve(points: readonly Point[]): Point[] {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i]
    const [before, after] = [points[i - 1] ?? from, points[i + 2] ?? to]

    return Array.from({ length: SAMPLES }, (_, n) => {
      const t = n / SAMPLES
      const along = (axis: 0 | 1) => 0.5 * (2 * from[axis] + (to[axis] - before[axis]) * t +
        (2 * before[axis] - 5 * from[axis] + 4 * to[axis] - after[axis]) * t * t +
        (3 * from[axis] - before[axis] - 3 * to[axis] + after[axis]) * t ** 3)

      return [along(0), along(1)] as Point
    })
  })
}

/** 沿著路線每隔一步放一個腳印，左右腳輪流 */
export function layTrail(path: readonly Point[], width: number, height: number, stride: number): Step[] {
  const line = curve(path.map(([x, y]): Point => [x * width, y * height]))
  const steps: Step[] = []
  let left = 0

  line.slice(1).forEach(([x, y], i) => {
    const [fromX, fromY] = line[i]
    const length = Math.hypot(x - fromX, y - fromY)
    const heading = Math.atan2(x - fromX, fromY - y)

    for (; left <= length; left += stride) {
      const k = length ? left / length : 0

      steps.push({ x: fromX + (x - fromX) * k, y: fromY + (y - fromY) * k, heading, foot: steps.length % 2 ? 1 : -1 })
    }
    left -= length
  })

  return steps
}
