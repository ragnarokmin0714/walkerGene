import { accumulate, average, createReturnStream, deviation } from '../core/series'
import type { Random } from '../core/random'

/** 看過去幾天，猜未來幾天 */
export const PAST = 60
export const AHEAD = 14
/** 一共考幾次 */
export const ROUNDS = 36

const DAILY = 0.02
/** 「最近的平均」看幾天，「照著趨勢」的水準與方向各跟得多快 */
const WINDOW = 10
const LEVEL = 0.5
const SLOPE = 0.15

export interface Round {
  /** 價格的對數，先過去再未來 */
  past: number[]
  future: number[]
  /** 每一種猜法猜的十四天，順序和 METHODS 相同 */
  guesses: number[][]
  /** 每一種猜法平均差幾 % */
  misses: number[]
  /** 一天通常動多少，用來畫可能的範圍 */
  daily: number
}

/** 每種猜法：給過去的價格，回傳往後第 k 天的價格 */
export const METHODS: readonly ((past: readonly number[]) => (k: number) => number)[] = [
  (past) => () => past[past.length - 1],
  (past) => {
    const middle = average(past.slice(-WINDOW))

    return () => middle
  },
  // Holt 指數平滑：水準與方向各自慢慢更新
  (past) => {
    let [level, slope] = [past[0], 0]

    for (const value of past.slice(1)) {
      const before = level

      level = LEVEL * value + (1 - LEVEL) * (level + slope)
      slope = SLOPE * (level - before) + (1 - SLOPE) * slope
    }

    return (k) => level + slope * k
  },
  (past) => {
    const [first, last] = [past[0], past[past.length - 1]]

    return (k) => last + (last - first) / (past.length - 1) * k
  },
]

/** 一長串價格切成很多次考試；lean 越大，今天漲明天就越可能繼續漲 */
export function createRounds(random: Random, lean: number): Round[] {
  const next = createReturnStream(random, DAILY)
  let pull = 0
  const prices = accumulate(Array.from({ length: PAST + AHEAD * ROUNDS }, () => {
    const move = next()

    pull = lean * (0.94 * pull + 0.25 * move)

    return move * (1 - lean * 0.6) + pull
  }))

  return Array.from({ length: ROUNDS }, (_, round) => {
    const now = PAST + round * AHEAD
    const past = prices.slice(now - PAST, now)
    const future = prices.slice(now, now + AHEAD)
    const guesses = METHODS.map((method) => {
      const guess = method(past)

      return future.map((_value, k) => guess(k + 1))
    })

    return {
      past,
      future,
      guesses,
      misses: guesses.map((guess) => 100 * average(guess.map((value, k) => Math.abs(Math.exp(value - future[k]) - 1)))),
      daily: deviation(past.slice(1).map((value, i) => value - past[i])),
    }
  })
}
