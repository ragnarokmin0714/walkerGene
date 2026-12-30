import { average } from '../core/series'
import type { Random } from '../core/random'

/** 畫面上放幾天 */
export const SHOWN = 110

export interface Book {
  /** 一天一排，每排是每一項的比重；正的是看漲、負的是看跌，不看正負加起來是 1 */
  days: number[][]
  next: () => void
}

/** 每一項都有自己的想法，慢慢變；每天把想法換算成比重 */
export function createBook(random: Random, count: number, smoothness: number): Book {
  const keep = 0.9 + 0.095 * smoothness
  const push = Math.sqrt(1 - keep * keep)
  const views = Array.from({ length: count }, () => random.gauss())
  /** 真正拿在手上的，跟在想法後面 */
  const held = [...views]
  const days: number[][] = []

  return {
    days,
    next: () => {
      views.forEach((view, i) => {
        views[i] = view * keep + random.gauss() * push
        held[i] += (views[i] - held[i]) * (0.5 - 0.42 * smoothness)
      })

      const total = held.reduce((sum, value) => sum + Math.abs(value), 0) || 1

      days.push(held.map((value) => value / total))
      if (days.length > SHOWN + 1) days.shift()
    },
  }
}

/** 平均每天有多少比例換了手：買進和賣出都算 */
export const turnover = (days: readonly (readonly number[])[]): number =>
  average(days.slice(1).map((day, i) => day.reduce((sum, value, item) => sum + Math.abs(value - days[i][item]), 0)))
