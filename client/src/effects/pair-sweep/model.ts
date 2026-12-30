import { createReturnStream } from '../core/series'
import type { Random } from '../core/random'

/** 快線試 3 到 54 天，慢線試 30 到 237 天 */
export const FAST = Array.from({ length: 18 }, (_, i) => 3 + i * 3)
export const SLOW = Array.from({ length: 24 }, (_, i) => 30 + i * 9)
/** 前面這麼多天拿來挑冠軍，剩下的是後來 */
export const PRACTICE = 900
export const DAYS = 1300

/** 最慢的那條線要等這麼多天才算得出來 */
const WARM = SLOW[SLOW.length - 1]

/** 有時漲、有時跌的一段路；每一段持續幾個月 */
export function createPrice(random: Random): number[] {
  const next = createReturnStream(random, 0.022)
  let [level, drift] = [0, 0]

  return Array.from({ length: DAYS + WARM }, () => {
    if (random.next() < 0.011) drift = random.gauss() * 0.0032

    level += drift + next()

    return Math.exp(level)
  })
}

export interface Trial {
  fast: number
  slow: number
  /** 每一天的身價，從 1 開始 */
  equity: readonly number[]
  /** 挑選用的那一段變成幾倍 */
  practice: number
  /** 後來那一段變成幾倍 */
  later: number
}

/** 快線在慢線上面就拿著，不然就空手；今天的決定明天才生效，才不算偷看答案 */
export function trade(price: readonly number[], totals: readonly number[], fast: number, slow: number, fee: number): Trial {
  const equity: number[] = []
  let [worth, isIn] = [1, false]

  for (let day = WARM; day < price.length; day++) {
    if (isIn) worth *= price[day] / price[day - 1]

    const averageOf = (length: number) => (totals[day + 1] - totals[day + 1 - length]) / length
    const wants = averageOf(fast) > averageOf(slow)

    if (wants !== isIn) worth *= 1 - fee / 100
    isIn = wants
    equity.push(worth)
  }

  return { fast, slow, equity, practice: equity[PRACTICE - 1], later: worth / equity[PRACTICE - 1] }
}

export interface Sweep {
  trials: readonly Trial[]
  /** 練習成績最好的是第幾個 */
  best: number
}

/** 快線一定要比慢線短，其他的搭配全部試一次 */
export function sweep(random: Random, fee: number): Sweep {
  const price = createPrice(random)
  const totals = [0]

  for (const value of price) totals.push(totals[totals.length - 1] + value)

  const trials = SLOW.flatMap((slow) => FAST.filter((fast) => fast < slow).map((fast) => trade(price, totals, fast, slow, fee)))
  const best = trials.reduce((top, { practice }, i) => (practice > trials[top].practice ? i : top), 0)

  return { trials, best }
}
