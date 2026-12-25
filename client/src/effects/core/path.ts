import type { Point } from './types'

const distance = ([a, b]: Point, [c, d]: Point): number => Math.hypot(c - a, d - b)

/** 折線的總長 */
export const lengthOf = (points: readonly Point[]): number =>
  points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0)

/** 沿著折線走一段路之後的位置；走過頭就停在終點 */
export function walk(points: readonly Point[], length: number): Point {
  let left = length

  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]]
    const side = distance(from, to)

    if (left <= side) return [from[0] + (to[0] - from[0]) * left / side, from[1] + (to[1] - from[1]) * left / side]
    left -= side
  }

  return points[points.length - 1]
}

/** 三次貝茲曲線走到 k（0 到 1）的位置；x 和 y 各算一次，傳進四個控制點的同一個座標 */
export const bezier = (k: number, [a, b, c, d]: readonly [number, number, number, number]): number => {
  const u = 1 - k

  return u * u * u * a + 3 * u * u * k * b + 3 * u * k * k * c + k * k * k * d
}
