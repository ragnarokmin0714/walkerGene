import { accumulate, average, createReturnStream, deviation } from '../core/series'
import type { Random } from '../core/random'

/** 拿最近幾天去找，以及看後來幾天 */
export const RECENT = 30
export const AHEAD = 14

const HISTORY = 1400
/** 完全平的一段沒有形狀可比 */
const FLAT = 1e-9

export interface Match {
  /** 從第幾天開始 */
  start: number
  /** 那一段的形狀，和 recent 用一樣的單位 */
  shape: number[]
  /** 接下來每一天離那一段的最後一天多遠，同樣的單位 */
  after: number[]
  /** 後來漲跌的比例 */
  change: number
}

export interface Search {
  recent: number[]
  /** 過去從每一天開始的那一段，和現在差多少；越小越像 */
  gaps: Float64Array
  matches: Match[]
}

/** 去掉高低與大小，只留形狀 */
export function shapeOf(values: readonly number[]): number[] {
  const middle = average(values)
  const spread = Math.max(FLAT, deviation(values))

  return values.map((value) => (value - middle) / spread)
}

export const createHistory = (random: Random): number[] => {
  const next = createReturnStream(random, 0.022)

  return accumulate(Array.from({ length: HISTORY }, () => next() + 0.0006))
}

/** 拿最近一段和過去每一段比，挑出最像又互不重疊的幾段 */
export function search(prices: readonly number[], count: number): Search {
  const recent = shapeOf(prices.slice(-RECENT))
  const gaps = new Float64Array(prices.length - RECENT * 2 - AHEAD)

  for (let start = 0; start < gaps.length; start++) {
    const shape = shapeOf(prices.slice(start, start + RECENT))

    gaps[start] = Math.sqrt(shape.reduce((sum, value, i) => sum + (value - recent[i]) ** 2, 0))
  }

  const order = Array.from(gaps.keys()).sort((a, b) => gaps[a] - gaps[b])
  const starts: number[] = []

  for (const start of order) {
    if (starts.length === count) break
    if (starts.every((other) => Math.abs(other - start) > RECENT / 2)) starts.push(start)
  }

  return {
    recent,
    gaps,
    matches: starts.map((start) => {
      const window = prices.slice(start, start + RECENT)
      const spread = Math.max(FLAT, deviation(window))
      const last = window[RECENT - 1]
      const later = prices.slice(start + RECENT, start + RECENT + AHEAD)

      return {
        start,
        shape: shapeOf(window),
        after: [0, ...later.map((value) => (value - last) / spread)],
        change: Math.exp(later[AHEAD - 1] - last) - 1,
      }
    }),
  }
}
