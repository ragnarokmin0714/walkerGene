import { TAU } from './math'

/** 可重現的亂數：同一個種子永遠畫出同一個畫面，測試才能逐格比對 */
export interface Random {
  /** 0（含）到 1（不含） */
  next: () => number
  range: (low: number, high: number) => number
  /** 0 到 count - 1 的整數 */
  index: (count: number) => number
  pick: <T>(items: readonly T[]) => T
  /** 標準常態分布 */
  gauss: () => number
}

/** mulberry32：狀態只有一個 32 位元整數，夠快也夠均勻 */
export function createRandom(seed: number): Random {
  let state = seed

  const next = () => {
    state = state + 0x6D2B79F5 | 0

    let t = Math.imul(state ^ state >>> 15, 1 | state)

    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t

    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }

  const index = (count: number) => Math.floor(next() * count)

  return {
    next,
    index,
    range: (low, high) => low + (high - low) * next(),
    pick: (items) => items[index(items.length)],
    gauss: () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next()),
  }
}
