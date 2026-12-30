import { clamp } from '../core/math'
import type { Point } from '../core/types'

export interface Step {
  x: number
  y: number
  /** 走的方向；0 是往上 */
  heading: number
  /** 左腳是 -1，右腳是 1 */
  foot: 1 | -1
  /** 腳印多長 */
  length: number
  /** 在路線的第幾段；小數是那一段走了多少 */
  at: number
}

const SAMPLES = 24
/** 一步跨多遠，是腳印長度的幾倍 */
const STRIDE = 1.25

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

/** 沿著路線一步放一個腳印，左右腳輪流；lengthAt 是走了多遠之後腳印該多長 */
export function layTrail(path: readonly Point[], lengthAt: (walked: number) => number): Step[] {
  const line = curve(path)
  const steps: Step[] = []
  let walked = 0
  let next = lengthAt(0) * STRIDE

  line.slice(1).forEach(([x, y], i) => {
    const [fromX, fromY] = line[i]
    const distance = Math.hypot(x - fromX, y - fromY)
    const heading = Math.atan2(x - fromX, fromY - y)

    while (distance && next <= walked + distance) {
      const k = (next - walked) / distance
      const length = lengthAt(next)

      steps.push({
        x: fromX + (x - fromX) * k, y: fromY + (y - fromY) * k,
        heading, foot: steps.length % 2 ? 1 : -1, length, at: (i + k) / SAMPLES,
      })
      next += length * STRIDE
    }
    walked += distance
  })

  return steps
}

/** 走近之後的腳印多長；窄的畫面小一點 */
export const footLength = (width: number, size = 54) => size * clamp(width / 1280, 0.56, 1)

/** 會踩到不能踩的東西嗎 */
export const isDry = (dry: readonly DOMRect[], { x, y }: Pick<Step, 'x' | 'y'>, margin: number) => dry.some(({ left, right, top, bottom }) => (
  x > left - margin && x < right + margin && y > top - margin && y < bottom + margin))
