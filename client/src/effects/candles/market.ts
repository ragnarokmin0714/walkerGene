import { createRandom } from '../core/random'
import type { Candle } from './types'

const START_PRICE = 100
/** 一根蠟燭走幾秒 */
const CANDLE_SECONDS = 6
const TICK_SECONDS = 0.05
/** 每根的起伏、每次跳動的起伏，都是價格的比例 */
const SWING = 0.0022
const TICK = 0.00004
/** 偶爾一根特別長，成交量也跟著放大 */
const JUMP = { chance: 0.09, size: 0.011, volume: 70 }

export interface Market {
  candles: Candle[]
  advance: (dt: number) => void
}

/** 模擬行情：先走出一段歷史，之後讓最後一根跳動，時間到就換下一根 */
export function createMarket({ seed, count, data }: { seed: number, count: number, data?: readonly Candle[] }): Market {
  const random = createRandom(seed)

  const nextCandle = (open: number): Candle => {
    const jump = random.next() < JUMP.chance ? JUMP.size * (random.next() < 0.5 ? -1 : 1) : 0
    const close = open * (1 + jump + random.gauss() * SWING)

    return {
      open,
      close,
      high: Math.max(open, close) * (1 + random.next() * SWING / 2),
      low: Math.min(open, close) * (1 - random.next() * SWING / 2),
      volume: 0.15 + random.next() * 0.2 + Math.abs(jump) * JUMP.volume,
    }
  }

  const candles: Candle[] = data ? data.map((candle) => ({ ...candle })) : []

  while (candles.length < count) candles.push(nextCandle(candles.at(-1)?.close ?? START_PRICE))

  let age = 0
  let wait = 0
  let push = 0

  const tick = () => {
    const last = candles[candles.length - 1]

    push = push * 0.97 + random.gauss() * 0.25
    last.close *= 1 + push * TICK
    last.high = Math.max(last.high, last.close)
    last.low = Math.min(last.low, last.close)
    last.volume += 0.002
  }

  const advance = (dt: number) => {
    for (wait -= dt; wait < 0; wait += TICK_SECONDS) tick()
    age += dt
    if (age < CANDLE_SECONDS) return

    const { close } = candles[candles.length - 1]

    age = 0
    candles.shift()
    candles.push({ open: close, high: close, low: close, close, volume: 0.15 + random.next() * 0.1 })
  }

  return { candles, advance }
}
