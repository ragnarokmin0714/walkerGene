import type { RankItem } from './types'
import type { Random } from '../core/random'

/** 一天分成幾段、一段跳幾次；走勢線每段記一點，留最近五天 */
const SLOTS = 13
const TICKS = 8
const KEPT = SLOTS * 5
/** 跟著大家一起漲跌的部分與自己的部分，平方和是 1 */
const TOGETHER = 0.5
const ALONE = Math.sqrt(1 - TOGETHER * TOGETHER)
/** 白天每跳一次、隔夜一次，各占一天漲跌的幾成 */
const PER_TICK = 0.78 / Math.sqrt(SLOTS * TICKS)
const OVERNIGHT = 0.62

export interface Quote {
  name: string
  price: number
  /** 昨天收盤 */
  previous: number
  /** 最近五天的走勢 */
  history: number[]
}

/** 一組一起漲跌的價格；每過一天，漲跌幅從 0 重新算 */
export function createQuotes(random: Random, items: readonly RankItem[]) {
  const quotes = items.map(({ name, price }): Quote => ({ name, price, previous: price, history: [] }))
  let tick = 0
  let slot = 0

  const move = (share: number) => {
    const together = random.gauss()

    quotes.forEach((quote, i) => {
      const { price: start, swing } = items[i]
      const pull = 0.012 * Math.log(quote.price / start)

      quote.price *= Math.exp(share * (swing / 100 * (TOGETHER * together + ALONE * random.gauss()) - pull))
    })
  }

  const nextDay = () => {
    slot = 0
    for (const quote of quotes) quote.previous = quote.price
    move(OVERNIGHT)
  }

  return {
    quotes,
    tick: () => {
      if (slot === SLOTS) nextDay()
      move(PER_TICK)
      if (++tick % TICKS) return

      slot++
      for (const { history, price } of quotes) {
        history.push(price)
        if (history.length > KEPT) history.shift()
      }
    },
    /** 先跳幾次：把走勢線填滿，再多走半天，一開始就看得出誰漲誰跌 */
    warmUp: (KEPT + Math.floor(SLOTS / 2)) * TICKS,
  }
}
