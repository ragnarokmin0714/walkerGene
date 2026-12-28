import { TAU } from '../core/math'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export interface Shard {
  points: readonly Point[]
  center: Point
  /** 離敲下去的點多遠 */
  distance: number
}

const SPOKES = 13
/** 第一圈裂紋的半徑（佔對角線的比例），之後每一圈大幾倍 */
const [FIRST, GROWTH] = [0.045, 1.72]
/** 小於這個面積（平方像素）的碎屑不畫 */
const CRUMB = 6

export const areaOf = (points: readonly Point[]): number => Math.abs(points.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = points[(i + 1) % points.length]

  return sum + x * nextY - nextX * y
}, 0)) / 2

/** 沿著一條直線切掉外側；axis 是 0（x）或 1（y） */
function cut(points: readonly Point[], axis: 0 | 1, limit: number, side: 1 | -1): Point[] {
  const depth = (point: Point) => (point[axis] - limit) * side

  return points.flatMap((point, i) => {
    const next = points[(i + 1) % points.length]
    const [a, b] = [depth(point), depth(next)]
    const kept: Point[] = a >= 0 ? [point] : []

    if (a >= 0 !== b >= 0) {
      const k = a / (a - b)

      kept.push([point[0] + (next[0] - point[0]) * k, point[1] + (next[1] - point[1]) * k])
    }

    return kept
  })
}

const inside = (points: readonly Point[], width: number, height: number): Point[] =>
  cut(cut(cut(cut(points, 0, 0, 1), 0, width, -1), 1, 0, 1), 1, height, -1)

/** 從一點往外裂：放射的裂紋加上一圈一圈的裂紋，像玻璃被敲到的樣子 */
export function fracture(width: number, height: number, [x, y]: Point, random: Random): Shard[] {
  const diagonal = Math.hypot(width, height)
  const angles = Array.from({ length: SPOKES }, (_, i) => (i + random.range(-0.34, 0.34)) * TAU / SPOKES)
  const rings: Point[][] = [angles.map(() => [x, y])]

  // 最後一圈一定要蓋過最遠的角落
  for (let radius = diagonal * FIRST; radius < diagonal * 2.4; radius *= GROWTH) {
    rings.push(angles.map((angle) => {
      const reach = radius * random.range(0.84, 1.16)

      return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach]
    }))
  }

  return rings.slice(1).flatMap((ring, r) => angles.flatMap((_, i) => {
    const j = (i + 1) % SPOKES
    const inner = rings[r]
    const points = inside(r ? [inner[i], ring[i], ring[j], inner[j]] : [inner[i], ring[i], ring[j]], width, height)

    if (points.length < 3 || areaOf(points) < CRUMB) return []

    const center: Point = [
      points.reduce((sum, point) => sum + point[0], 0) / points.length,
      points.reduce((sum, point) => sum + point[1], 0) / points.length,
    ]

    return [{ points, center, distance: Math.hypot(center[0] - x, center[1] - y) }]
  }))
}
