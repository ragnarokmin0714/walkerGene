import { ease, mix } from '../core/math'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import { indicatorsOf } from './indicators'
import { createMarket } from './market'
import type { CandlesParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const RISE = { body: '#4fe0b0', volume: 'rgba(79,200,150,.65)', tag: '#27a35f' }
const FALL = { body: '#e2364f', volume: 'rgba(200,48,66,.7)', tag: INK.redDark }
const INSET = { left: 12, right: 98, top: 24, bottom: 58 }
/** 成交量長條的高度與離底邊的距離 */
const VOLUME = { height: 38, bottom: 8 }
/** 蠟燭寬度佔一格的比例（一半） */
const HALF_BODY = 0.34
const GRID_LINES = 5
/** 價格範圍改變時，縱軸花多久跟上 */
const AXIS_SECONDS = 0.5

const whole = (price: number) => Math.round(price).toLocaleString('en-US')

export default defineSketch<CandlesParams>(({ ctx, env, initial, params }) => {
  let range: { low: number, high: number } | null = null
  const { seed = 9, data } = initial
  const market = createMarket({ seed, data, count: initial.count ?? data?.length ?? 72 })
  const { candles } = market
  const pen = createTerminalPen(ctx, env.fonts)

  /** 縱軸範圍慢慢跟上資料，才不會每跳一次就整張圖抖一下 */
  const fitRange = (low: number, high: number, dt: number) => {
    range = range
      ? { low: ease(range.low, low, dt, AXIS_SECONDS), high: ease(range.high, high, dt, AXIS_SECONDS) }
      : { low, high }

    return range
  }

  const draw = ({ width, height }: StageView, dt: number) => {
    const { format = whole } = params()
    const [x0, x1, y0, y1] = [INSET.left, width - INSET.right, INSET.top, height - INSET.bottom]
    const { fast, slow, bands, weighted } = indicatorsOf(candles)
    const { low, high } = fitRange(
      Math.min(...bands.map(({ lower }) => lower), ...candles.map((candle) => candle.low)),
      Math.max(...bands.map(({ upper }) => upper), ...candles.map((candle) => candle.high)),
      dt,
    )
    const pitch = (x1 - x0) / candles.length
    const toX = (i: number) => x0 + (i + 0.5) * pitch
    const toY = (price: number) => mix(y1, y0, (price - low) / (high - low))
    const trace = (prices: readonly number[]) => prices.map((price, i): Point => [toX(i), toY(price)])
    const last = candles[candles.length - 1]
    const lastY = toY(last.close)

    for (let i = 0; i < GRID_LINES; i++) {
      const y = mix(y0, y1, i / (GRID_LINES - 1))

      pen.line([x0, y], [x1, y], 'rgba(120,135,165,.10)')
      if (Math.abs(y - lastY) > 13) {
        pen.text(format(mix(high, low, i / (GRID_LINES - 1))), width - 12, y + 4, { align: 'right' })
      }
    }

    const upper = trace(bands.map((band) => band.upper))
    const lower = trace(bands.map((band) => band.lower))

    ctx.beginPath()
    for (const point of [...upper, ...[...lower].reverse()]) ctx.lineTo(...point)
    ctx.fillStyle = 'rgba(92,80,190,.22)'
    ctx.fill()
    pen.poly(upper, 'rgba(154,151,245,.55)', 1.2)
    pen.poly(lower, 'rgba(154,151,245,.55)', 1.2)

    const busiest = Math.max(...candles.map(({ volume }) => volume))

    candles.forEach((candle, i) => {
      const x = toX(i)
      const tone = candle.close >= candle.open ? RISE : FALL
      const volume = candle.volume / busiest * VOLUME.height
      const [open, close] = [toY(candle.open), toY(candle.close)]

      ctx.fillStyle = tone.volume
      ctx.fillRect(x - pitch * HALF_BODY, height - VOLUME.bottom - volume, pitch * HALF_BODY * 2, volume)
      pen.line([x, toY(candle.high)], [x, toY(candle.low)], tone.body, 1.4)
      ctx.fillStyle = tone.body
      ctx.fillRect(x - pitch * HALF_BODY, Math.min(open, close), pitch * HALF_BODY * 2, Math.max(1.6, Math.abs(open - close)))
    })

    pen.poly(trace(slow), '#f0b266', 1.6)
    pen.poly(trace(fast), '#f4f7fb', 1.6)
    pen.line([x0, toY(weighted)], [x1, toY(weighted)], INK.yellow, 1.6, [7, 5])
    pen.line([x0, lastY], [x1, lastY], '#cfd6e2', 1.2, [2, 4])
    ctx.fillStyle = (last.close >= last.open ? RISE : FALL).tag
    ctx.fillRect(x1 + 6, lastY - 9, 62, 18)
    pen.text(format(last.close), x1 + 37, lastY + 4, { color: '#fff', align: 'center', weight: 800 })
  }

  return {
    designWidth: chartWidth(840),
    frame: (view, dt) => {
      const { speed = 1 } = params()

      if (speed) market.advance(dt * speed)
      draw(view, dt)
    },
  }
})
