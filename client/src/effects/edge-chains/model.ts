import { accumulate, average, deviation } from '../core/series'
import type { Random } from '../core/random'

export const CHAINS = 4
/** 調整時用的天數，以及後來新的日子 */
export const TUNED = 110
export const FRESH = 90
/** 圖上每條鏈留最近幾步 */
export const TRACE = 90
export const BINS = 45

/** 分布圖左右各到幾個標準誤 */
const REACH = 4.2
/** 每天平均動幾 % */
const DAILY = 1.6
/** 調整的時候看起來總是很漂亮 */
const TUNED_EDGE = 0.42

export interface Study {
  /** 累積的賺賠，單位是 % */
  money: number[]
  /** 每條鏈最近走過的值，單位和 low、high 相同 */
  traces: number[][]
  /** 每一格落了幾次 */
  bins: number[]
  low: number
  high: number
  draws: number
  /** 大於零的次數 */
  positive: number
}

/**
 * 真正的優勢看不到，只能從新的日子反推。四條鏈從不同的地方出發，
 * 每次隨便挪一步：更合理就過去，比較不合理偶爾也過去（Metropolis 抽樣）。
 */
export function createStudy(random: Random, edge: number) {
  const draw = (mean: number) => (): number => mean + random.gauss() * DAILY
  const fresh = Array.from({ length: FRESH }, draw(edge))
  const [middle, spread] = [average(fresh), deviation(fresh) / Math.sqrt(FRESH)]
  const reach = Math.max(REACH * spread, Math.abs(middle) + 2.5 * spread)
  const study: Study = {
    money: accumulate([...Array.from({ length: TUNED }, draw(TUNED_EDGE)), ...fresh]),
    traces: Array.from({ length: CHAINS }, (_, i) => [middle + (i - 1.5) * spread * 2]),
    bins: Array.from({ length: BINS }, () => 0),
    low: -reach,
    high: reach,
    draws: 0,
    positive: 0,
  }
  const support = (value: number) => -0.5 * ((value - middle) / spread) ** 2

  return {
    study,
    advance: () => {
      for (const trace of study.traces) {
        const from = trace[trace.length - 1]
        const to = from + random.gauss() * spread * 2.2
        const value = Math.log(1 - random.next()) < support(to) - support(from) ? to : from
        const bin = Math.floor((value - study.low) / (study.high - study.low) * BINS)

        trace.push(value)
        if (trace.length > TRACE) trace.shift()
        if (bin >= 0 && bin < BINS) study.bins[bin]++
        study.draws++
        if (value > 0) study.positive++
      }
    },
  }
}
