import { clamp, mix, smooth } from '../core/math'
import { pickMinutiae } from './print'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

/** 每個特徵點連到前面最近的兩個點 */
function link(points: readonly Point[]): (readonly [number, number])[] {
  return points.flatMap(([x, y], i) => points
    .slice(0, i)
    .map(([px, py], k) => [Math.hypot(px - x, py - y), k] as const)
    .sort(([a], [b]) => a - b)
    .slice(0, 2)
    .map(([, k]) => [i, k] as const))
}

/** 由上往下一個一個找到特徵點，再連起來；progress 是找到幾成 */
export function createMatch(pen: Pen, seed: number, count: number, color: string) {
  const points = pickMinutiae(seed, count)
  const links = link(points)
  const { ctx } = pen

  return (progress: number, [x, y]: Point) => {
    const found = progress * points.length

    if (!found) return

    ctx.globalAlpha = 0.5
    for (const [i, k] of links) {
      const grown = clamp(found - i)
      const [from, to] = [points[k], points[i]]

      if (grown) pen.line(from, [mix(from[0], to[0], grown), mix(from[1], to[1], grown)], color, 1.8)
    }

    points.forEach((point, i) => {
      const size = mix(34, 9, smooth(clamp(found - i)))

      ctx.globalAlpha = clamp(found - i)
      ctx.strokeStyle = color
      ctx.lineWidth = 2.4
      ctx.strokeRect(point[0] - size, point[1] - size, size * 2, size * 2)
      pen.disc(point[0], point[1], 3.2, '#fff')
    })

    ctx.globalAlpha = 1
    pen.text(`${String(Math.round(progress * 100)).padStart(3, '0')}%`, x, y, { size: 44, weight: 800 })
    pen.text(`${Math.round(found)}/${points.length}`, x, y + 32, { size: 24 })
  }
}
