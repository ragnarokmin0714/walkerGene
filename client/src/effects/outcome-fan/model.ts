import { mix } from '../core/math'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export const OUTCOMES = 6
export const KINDS = 6

export interface Clue {
  x: number
  y: number
  radius: number
  kind: number
  /** 和哪幾個結果有關 */
  outcomes: readonly number[]
  isFromHub: boolean
  /** 在最外圍，旁邊有空間寫名字 */
  isRim: boolean
}

export interface Fan {
  outcomes: readonly Point[]
  hub: Point
  clues: readonly Clue[]
}

/** 線索散開的範圍：左邊收窄、右邊鼓起來，像一把扇子 */
const SPREAD = { left: 98, right: 372, middle: 226, half: 186 }
const HUB: Point = [212, 24]

/** 在 k（0 最左、1 最右）這個地方，扇子上下各能到多遠 */
const halfAt = (k: number) => SPREAD.half * Math.sin(Math.PI * mix(0.16, 0.93, k)) ** 0.8

/** 找一個離別人最遠的空位；多試幾次，疏密就很平均 */
function findPlace(random: Random, placed: readonly Clue[], tries: number) {
  let [best, room] = [{ x: 0, y: 0, k: 0, rim: 0 }, -Infinity]

  for (let i = 0; i < tries; i++) {
    const k = Math.sqrt(random.next())
    const rim = random.range(-1, 1)
    const [x, y] = [mix(SPREAD.left, SPREAD.right, k), SPREAD.middle + rim * halfAt(k)]
    const nearest = Math.min(...placed.map((other) => Math.hypot(other.x - x, other.y - y) - other.radius), 999)

    if (nearest > room) [best, room] = [{ x, y, k, rim }, nearest]
  }

  return { ...best, room }
}

/** 高度愈接近的結果，和這個線索愈可能有關；每個線索 1 到 3 個 */
function relate(random: Random, y: number, outcomes: readonly Point[]): number[] {
  const wanted = 1 + random.index(3)
  const chosen = new Set<number>()

  while (chosen.size < wanted) {
    const at = random.index(outcomes.length)

    if (random.next() < Math.exp(-(((outcomes[at][1] - y) / 130) ** 2))) chosen.add(at)
  }

  return [...chosen]
}

export function createFan(random: Random, count: number): Fan {
  const outcomes = Array.from({ length: OUTCOMES }, (_, i): Point => [22, 78 + i * 60])
  const clues: Clue[] = []

  while (clues.length < count) {
    const { x, y, k, rim, room } = findPlace(random, clues, 14)
    // 先放的比較大，也比較靠中間；後來的只能塞進剩下的空位
    const wish = clues.length < count * 0.12 ? random.range(5.4, 8) : random.range(2.2, 4.8)
    const radius = Math.min(wish * (1 - 0.4 * Math.abs(rim)), Math.max(1.4, room - 1.6))

    clues.push({
      x, y, radius, kind: Math.floor(random.next() ** 1.5 * KINDS), outcomes: relate(random, y, outcomes),
      isFromHub: random.next() < 0.3, isRim: Math.abs(rim) > 0.86 && k > 0.25,
    })
  }

  return { outcomes, hub: HUB, clues }
}

/** 和第 index 個結果有關的線索 */
export const cluesOf = ({ clues }: Fan, index: number): Clue[] => clues.filter(({ outcomes }) => outcomes.includes(index))

/** 每一種線索各有幾個 */
export function countKinds(clues: readonly Clue[]): number[] {
  const counts = Array.from({ length: KINDS }, () => 0)

  for (const { kind } of clues) counts[kind]++

  return counts
}
