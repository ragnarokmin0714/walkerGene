import type { Random } from '../core/random'

/** 快線試 2 到 34 小時，慢線試 36 到 100 小時：33 × 33 種搭配 */
export const SIDE = 33
export const FAST = Array.from({ length: SIDE }, (_, i) => 2 + i)
export const SLOW = Array.from({ length: SIDE }, (_, i) => 36 + i * 2)
/** 前面幾小時拿來挑、後面幾小時留著考試；整段往後移幾次、一次幾小時 */
export const [PRACTICE, LATER, WINDOWS, SHIFT] = [240, 96, 48, 2]

/** 最慢的那條線要等這麼多小時才算得出來 */
const WARM = SLOW[SIDE - 1]
const START = 48000

export interface Walk {
  prices: readonly number[]
  /** 到每一小時為止的總和，用來很快算出平均 */
  totals: readonly number[]
}

/** 一段每小時的價格：有時候有方向，有時候只是上下晃 */
export function createWalk(random: Random): Walk {
  const prices: number[] = []
  const totals = [0]
  let [level, drift, step] = [0, 0.0007, 0]

  for (let hour = 0; hour < WARM + PRACTICE + LATER + WINDOWS * SHIFT; hour++) {
    if (random.next() < 0.02) drift = random.gauss() * 0.0011
    // 這一小時的漲跌有一點接著上一小時，成績才會連成一座山而不是一堆刺
    step = step * 0.45 + random.gauss() * 0.0017
    level += drift - level * 0.004 + step
    prices.push(START * Math.exp(level))
    totals.push(totals[hour] + prices[hour])
  }

  return { prices, totals }
}

/** 前面 length 小時的平均，算到第 hour 小時為止 */
export const averageAt = ({ totals }: Walk, hour: number, length: number): number => (totals[hour + 1] - totals[hour + 1 - length]) / length

/** 第幾段的第一個小時 */
export const startOf = (window: number): number => WARM + window * SHIFT

export interface Order {
  /** 從第幾小時開始、做幾小時 */
  from: number
  hours: number
  /** 兩條線各看幾小時 */
  fast: number
  slow: number
  /** 買賣一次扣掉萬分之幾 */
  fee: number
}

export interface Result {
  /** 賺或賠了本金的幾成 */
  net: number
  /** 途中從最高點掉下來最多幾成 */
  drop: number
  trades: number
}

/**
 * 快線在慢線上面就拿著，不然就空手；這一小時的決定下一小時才生效，才不算偷看答案。
 * onHour 會依序收到每一小時的身價，要畫線的時候才給。
 */
export function trade(walk: Walk, { from, hours, fast, slow, fee }: Order, onHour?: (worth: number) => void): Result {
  const { prices } = walk
  let [worth, peak, drop, trades, isIn] = [1, 1, 0, 0, false]

  for (let hour = from; hour < from + hours; hour++) {
    if (isIn) worth *= prices[hour] / prices[hour - 1]

    const wants = averageAt(walk, hour, fast) > averageAt(walk, hour, slow)

    if (wants !== isIn) {
      worth *= 1 - fee / 10000
      trades++
      isIn = wants
    }

    peak = Math.max(peak, worth)
    drop = Math.max(drop, 1 - worth / peak)
    onHour?.(worth)
  }

  return { net: worth - 1, drop, trades }
}

export interface Pick {
  /** 在 FAST 與 SLOW 裡的第幾個 */
  fast: number
  slow: number
  net: number
}

export interface Study {
  window: number
  /** 每一種搭配的成績；第 slow 列、第 fast 欄 */
  grid: Float32Array
  low: number
  high: number
  /** 整張圖切成四塊，每一塊裡最好的；由好到壞 */
  picks: readonly Pick[]
}

/** 把這一段日子的每一種搭配都試一次 */
export function study(walk: Walk, window: number, fee: number): Study {
  const grid = new Float32Array(SIDE * SIDE)
  const best: (Pick | undefined)[] = [undefined, undefined, undefined, undefined]
  let [low, high] = [Infinity, -Infinity]

  for (let slow = 0; slow < SIDE; slow++) {
    for (let fast = 0; fast < SIDE; fast++) {
      // 先變成格子裡存的精度，最低和最高才會剛好落在格子上
      const net = Math.fround(trade(walk, { from: startOf(window), hours: PRACTICE, fast: FAST[fast], slow: SLOW[slow], fee }).net)
      const region = Number(fast > SIDE / 2) + Number(slow > SIDE / 2) * 2

      grid[slow * SIDE + fast] = net
      low = Math.min(low, net)
      high = Math.max(high, net)
      if (net > (best[region]?.net ?? -Infinity)) best[region] = { fast, slow, net }
    }
  }

  return { window, grid, low, high, picks: best.filter((pick) => pick !== undefined).sort((a, b) => b.net - a.net) }
}

/** 成績由低到高切成幾格，每格有幾種搭配 */
export function spreadOf({ grid, low, high }: Study, bins: number): number[] {
  const counts = Array.from({ length: bins }, () => 0)

  for (const net of grid) counts[Math.min(bins - 1, Math.floor((net - low) / (high - low || 1) * bins))]++

  return counts
}
