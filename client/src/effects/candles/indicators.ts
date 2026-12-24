import type { Candle } from './types'

const BAND_WINDOW = 20

/** 指數移動平均：越近的收盤價份量越重 */
function average(closes: readonly number[], span: number): number[] {
  let value = closes[0]

  return closes.map((close) => (value += (close - value) * 2 / (span + 1)))
}

/** 布林通道：最近 20 根的平均，上下各兩個標準差 */
function bands(closes: readonly number[]): { upper: number, lower: number }[] {
  return closes.map((_, i) => {
    const recent = closes.slice(Math.max(0, i - BAND_WINDOW + 1), i + 1)
    const mean = recent.reduce((a, b) => a + b) / recent.length
    const deviation = Math.sqrt(recent.reduce((a, b) => a + (b - mean) ** 2, 0) / recent.length)

    return { upper: mean + 2 * deviation, lower: mean - 2 * deviation }
  })
}

export function indicatorsOf(candles: readonly Candle[]) {
  const closes = candles.map(({ close }) => close)
  let traded = 0
  let volumes = 0

  for (const { close, volume } of candles) {
    traded += close * volume
    volumes += volume
  }

  return {
    fast: average(closes, 9),
    slow: average(closes, 21),
    bands: bands(closes),
    /** 成交量加權平均價 */
    weighted: traded / volumes,
  }
}
