import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

/** 一桶裝幾筆 */
export const LOTS = 36

/** 最近幾桶的平均；短的那個用來判斷現在的狀態 */
const AVERAGE = { long: 50, short: 12 }
/** 短期平均超過這個值就算異常 */
const ALARM = 0.42
/** 有多少機會有人知道內情：平常、異常時 */
const INFORMED = { calm: 0.28, toxic: 0.82 }
const LOT_SECONDS = 0.055
const FIRST_BUCKETS = 130
const WARM_UP = 12

/** 一桶裡買賣差多少，0 是各半，1 是全部同一邊 */
export const imbalance = (buys: number): number => Math.abs(2 * buys - LOTS) / LOTS

const mean = (values: readonly number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length

/** 成交量每滿一桶就算一次帳：桶子裡買賣越一面倒，越像有人知道內情 */
export function createBuckets(random: Random, lean: number) {
  let isToxic = false
  let left = 60
  const model = {
    /** 每一桶有幾筆是買的 */
    buckets: [] as number[],
    /** 還在裝的這一桶，true 是買 */
    lots: [] as boolean[],
    long: 0,
    short: 0.3,
    isHot: false,
    /** 累計裝滿幾桶 */
    closed: 0,
  }

  /** 這一桶裡，每一筆是買的機會 */
  const drawSide = (): number => {
    if (random.next() >= (isToxic ? INFORMED.toxic : INFORMED.calm)) return 0.5

    return random.next() < 0.5 ? lean : 1 - lean
  }

  const close = (buys: number) => {
    model.buckets.push(buys)
    if (model.buckets.length > AVERAGE.long) model.buckets.shift()

    if (--left < 0) {
      isToxic = !isToxic
      left = Math.floor(random.range(40, 71))
    }

    const gaps = model.buckets.map(imbalance)

    model.long = mean(gaps)
    model.short = mean(gaps.slice(-AVERAGE.short))
    model.isHot = model.short > ALARM
    model.closed++
  }

  for (let i = 0; i < FIRST_BUCKETS; i++) {
    const chance = drawSide()

    close(Array.from({ length: LOTS }, () => random.next() < chance).filter(Boolean).length)
  }

  let chance = drawSide()

  const step = () => {
    model.lots.push(random.next() < chance)
    if (model.lots.length < LOTS) return

    close(model.lots.filter(Boolean).length)
    model.lots = []
    chance = drawSide()
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(LOT_SECONDS, step) }
}
