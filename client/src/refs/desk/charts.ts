import type { Candle } from '@/effects/candles/types'

/** 兩張小圖直接寫成 SVG；內容只有數字，不含任何外來的文字 */

const [WIDTH, HEIGHT, VOLUME] = [260, 104, 16]

export function candlesOf(candles: readonly Candle[]): string {
  const low = Math.min(...candles.map((candle) => candle.low))
  const high = Math.max(...candles.map((candle) => candle.high))
  const busiest = Math.max(...candles.map(({ volume }) => volume))
  const pitch = WIDTH / candles.length
  const toY = (price: number) => 4 + (high - price) / (high - low) * (HEIGHT - VOLUME - 10)
  const last = toY(candles[candles.length - 1].close).toFixed(1)
  const bars = candles.map((candle, i) => {
    const x = (i + 0.5) * pitch
    const [open, close] = [toY(candle.open), toY(candle.close)]
    const tall = candle.volume / busiest * VOLUME

    return `<g class="${candle.close < candle.open ? 'down' : 'up'}">` +
      `<path d="M${x.toFixed(1)} ${toY(candle.high).toFixed(1)}V${toY(candle.low).toFixed(1)}"/>` +
      `<rect x="${(x - pitch * 0.32).toFixed(1)}" y="${Math.min(open, close).toFixed(1)}" width="${(pitch * 0.64).toFixed(1)}" height="${Math.max(0.8, Math.abs(open - close)).toFixed(1)}"/>` +
      `<rect class="volume" x="${(x - pitch * 0.32).toFixed(1)}" y="${(HEIGHT - tall).toFixed(1)}" width="${(pitch * 0.64).toFixed(1)}" height="${tall.toFixed(1)}"/></g>`
  })

  return `<path class="now" d="M0 ${last}H${WIDTH}"/>${bars.join('')}`
}

/** 十二小時的總和：零的上面和下面各用一種顏色 */
export function totalOf(totals: readonly number[], length: number): string {
  const [low, high] = [Math.min(0, ...totals), Math.max(1, ...totals)]
  const toY = (value: number) => (4 + (high - value) / (high - low) * 92).toFixed(1)
  const points = totals.map((value, i) => `${(i / length * 200).toFixed(1)} ${toY(value)}`)
  const zero = toY(0)
  const end = ((totals.length - 1) / length * 200).toFixed(1)
  const tone = totals[totals.length - 1] < 0 ? 'down' : 'up'

  return `<path class="now" d="M0 ${zero}H200"/>` +
    `<path class="area ${tone}" d="M0 ${zero}L${points.join('L')}L${end} ${zero}Z"/>` +
    `<path class="line ${tone}" d="M${points.join('L')}"/>`
}
