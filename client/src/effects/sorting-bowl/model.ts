import { clamp, mix } from '../core/math'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export const NOTES = 260
/** 碗口的橢圓：中心與兩個半徑 */
export const MOUTH = { x: 194, y: 104, rx: 152, ry: 17 }
export const GROUND = 334
/** 倒完、看完、收起來各在第幾秒 */
export const [POURED, SORTED, OVER] = [3.2, 7.6, 11.5]

const [FALL, HOP] = [0.55, 0.85]

export interface Note {
  /** 第幾種顏色 */
  tint: number
  turn: number
  /** 第幾秒開始往下掉 */
  pour: number
  from: Point
  /** 在碗裡的位置 */
  rest: Point
  /** 第幾秒被挑掉；留下的是 null */
  leave: number | null
  /** 掉在下面那堆的哪裡 */
  heap: Point
}

const gaussian = (value: number, width: number): number => Math.exp(-(value ** 2) / (2 * width ** 2))

/** 先決定每一張什麼時候掉進來、什麼時候被挑掉；之後任何時刻的畫面都算得出來 */
export function createNotes(random: Random, tints: number, keep: number): Note[] {
  const order = Array.from({ length: NOTES }, (_, i) => ({ i, rank: random.next() })).sort((a, b) => a.rank - b.rank).map(({ i }) => i)
  const kept = new Set(order.slice(0, keep))
  let gone = 0

  return Array.from({ length: NOTES }, (_, i) => {
    const across = clamp(random.gauss() * 0.42, -0.86, 0.86)
    const pile = 20 * (1 - across ** 2) * random.next()
    const isKept = kept.has(i)
    // 紙條照掉進來的順序被看；愈晚丟的，疊得愈高
    const share = gone / (NOTES - keep)
    const x = MOUTH.x + random.gauss() * 74

    if (!isKept) gone++

    return {
      tint: random.index(tints),
      turn: random.range(-0.9, 0.9),
      pour: i / NOTES * (POURED - FALL - 0.3),
      from: [MOUTH.x + random.range(-60, 60), -16],
      rest: [MOUTH.x + across * MOUTH.rx, MOUTH.y + 6 - pile + random.range(-4, 4)],
      leave: isKept ? null : POURED + share * (SORTED - POURED - HOP),
      heap: [clamp(x, 14, 374), GROUND - 4 - 78 * gaussian(x - MOUTH.x, 74) * (0.1 + 0.9 * share) * Math.sqrt(random.next())],
    }
  })
}

export interface Placed {
  at: Point
  turn: number
  where: 'air' | 'bowl' | 'heap'
}

/** 某一秒，這張紙條在哪裡；還沒掉下來就是 null */
export function placeOf({ pour, from, rest, leave, heap, turn }: Note, time: number): Placed | null {
  if (time < pour) return null

  if (leave === null || time < leave) {
    const k = clamp((time - pour) / FALL)

    return { at: [mix(from[0], rest[0], k), mix(from[1], rest[1], k * k)], turn: turn * (2 - k), where: k < 1 ? 'air' : 'bowl' }
  }

  // 從碗裡跳起來，越過離它近的那一邊，再掉到下面
  const k = clamp((time - leave) / HOP)
  const side = rest[0] < MOUTH.x ? -1 : 1
  const over: Point = [MOUTH.x + side * (MOUTH.rx + 62), MOUTH.y - 88]
  const curve = (axis: 0 | 1) => (1 - k) ** 2 * rest[axis] + 2 * k * (1 - k) * over[axis] + k * k * heap[axis]

  return { at: [curve(0), curve(1)], turn: turn + side * k * 5, where: k < 1 ? 'air' : 'heap' }
}

/** 碗裡還剩幾張 */
export const remaining = (notes: readonly Note[], time: number): number =>
  notes.filter(({ pour, leave }) => time >= pour && (leave === null || time < leave)).length
