import { average, createReturnStream, quantile } from '../core/series'
import type { Random } from '../core/random'

/** 用最近幾天的誤差決定範圍；太少不準，太多跟不上 */
const MEMORY = 110
/** 最近幾天有多少落在範圍裡 */
const REVIEW = 220

export interface Day {
  move: number
  /** 前一天就說好的範圍：正負各這麼多 */
  band: number
  isInside: boolean
}

/**
 * 不假設漲跌長什麼樣子，只看過去的誤差有多大（共形預測）。
 * 最近的誤差由小排到大，取第 level 名當範圍，以後大約就有這麼多會落在裡面。
 */
export function createForecaster(random: Random, level: number) {
  const next = createReturnStream(random, 0.02)
  const errors = Array.from({ length: MEMORY }, () => Math.abs(next()))
  const days: Day[] = []

  return {
    days,
    advance: () => {
      const band = quantile(errors, Math.min(1, level * (MEMORY + 1) / MEMORY))
      const move = next()

      days.push({ move, band, isInside: Math.abs(move) <= band })
      if (days.length > REVIEW) days.shift()
      errors.shift()
      errors.push(Math.abs(move))
    },
    /** 實際落在範圍裡的比例 */
    share: () => average(days.map(({ isInside }) => Number(isInside))),
  }
}
