import type { Random } from './random'

/** 統計類特效共用的模擬行情與基本統計 */

export const average = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length

export function deviation(values: readonly number[]): number {
  const middle = average(values)

  return Math.sqrt(average(values.map((value) => (value - middle) ** 2)))
}

/** 兩串一樣長的數字有多同步，-1 到 1；其中一串完全不動時是 0 */
export function correlation(a: readonly number[], b: readonly number[]): number {
  const [middleA, middleB] = [average(a), average(b)]
  let [both, spreadA, spreadB] = [0, 0, 0]

  for (let i = 0; i < a.length; i++) {
    const [x, y] = [a[i] - middleA, b[i] - middleB]

    both += x * y
    spreadA += x * x
    spreadB += y * y
  }

  return spreadA && spreadB ? both / Math.sqrt(spreadA * spreadB) : 0
}

/** 由小排到大之後，排在 share（0 到 1）那個位置的值 */
export function quantile(values: readonly number[], share: number): number {
  const sorted = [...values].sort((a, b) => a - b)

  return sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))]
}

/** 大漲大跌會一陣一陣來：今天動得大，明天通常也大（GARCH 模型）。長期平均的幅度是 size */
export function createReturnStream(random: Random, size = 0.02): () => number {
  let heat = 1

  return () => {
    const move = random.gauss() * Math.sqrt(heat)

    heat = 0.08 + 0.14 * move * move + 0.78 * heat

    return move * size
  }
}

/** 一連串的漲跌累積成價格的對數，從 0 開始 */
export function accumulate(moves: readonly number[]): number[] {
  let total = 0

  return moves.map((move) => (total += move))
}
