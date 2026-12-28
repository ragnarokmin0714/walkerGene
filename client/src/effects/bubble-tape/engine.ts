import { createDeskPen, WARM } from '../core/desk'
import { clamp, ease, mix } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker, warmUp } from '../core/ticker'
import { createTape, FLOORS, profile, SHOWN, weightedPrice, type Trade } from './model'
import type { BubbleTapeParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 340] as const
const CHART = { left: 0, right: 330, top: 34, bottom: 226 }
const LIST = { top: 246, height: 18, count: 5 }
const EVERY = 0.24
const PITCH = (CHART.right - CHART.left) / SHOWN
/** 多大一筆才寫上數量 */
const BIG = 180
/** 右邊那排長條最長多寬 */
const WIDE = 50
/** 泡泡冒出來花幾秒 */
const POP = 0.35

const colorOf = ({ isBuy }: Trade): string => (isBuy ? WARM.green : WARM.red)
const radiusOf = ({ size }: Trade): number => 1.6 + Math.sqrt(size) * 0.82

export default defineSketch<BubbleTapeParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const { trades, next } = createTape(createRandom(initial.seed ?? 9), initial.bulk ?? 0.3)
  let sinceLast = 1
  const advance = createTicker(EVERY, () => {
    next()
    sinceLast = 0
  })

  warmUp(SHOWN + 40, next)

  /** 上下邊界慢慢跟著價格走，圖才不會一跳一跳 */
  const range = { low: 0, high: 0 }
  const follow = (dt: number, isNow: boolean) => {
    const prices = trades.map(({ price }) => price)
    const [least, most] = [Math.min(...prices), Math.max(...prices)]
    const room = (most - least) * 0.13 + 0.3
    const [low, high] = [least - room, most + room]

    range.low = isNow ? low : ease(range.low, low, dt, 0.3)
    range.high = isNow ? high : ease(range.high, high, dt, 0.3)
  }
  const toY = (price: number) => mix(CHART.bottom, CHART.top, (price - range.low) / (range.high - range.low))

  /** 每一層價格成交了多少，貼在右邊 */
  const drawProfile = (p: Pen) => {
    const { buy, sell } = profile(trades, range.low, range.high)
    const most = Math.max(...buy.map((amount, i) => amount + sell[i]))
    const height = (CHART.bottom - CHART.top) / FLOORS

    buy.forEach((amount, i) => {
      const y = CHART.bottom - (i + 1) * height
      const [first, second] = [amount / most * WIDE, sell[i] / most * WIDE]

      p.rect(CHART.right + 6, y + 0.6, first, height - 1.2, translucent(WARM.green, 0.65))
      p.rect(CHART.right + 6 + first, y + 0.6, second, height - 1.2, translucent(WARM.red, 0.65))
    })
  }

  const drawBubbles = (shift: number) => {
    const place = (i: number): Point => [CHART.right - (trades.length - i - 0.5 + shift) * PITCH, toY(trades[i].price)]

    pen.poly(trades.map((_, i) => place(i)), 'rgba(246,240,232,.3)', 1)
    trades.forEach((trade, i) => {
      const [x, y] = place(i)
      const isLast = i === trades.length - 1
      const radius = radiusOf(trade) * (isLast ? clamp(0.3 + sinceLast / POP * 0.7) : 1)
      const color = colorOf(trade)

      pen.disc(x, y, radius, translucent(color, trade.size >= BIG ? 0.42 : 0.24))
      pen.ring(x, y, radius, translucent(color, 0.85), trade.size >= BIG ? 1.8 : 1)
      if (isLast) pen.glow(x, y, radius + 12, color, 0.8 * clamp(1 - sinceLast / 0.6))
    })
    // 數字最後才寫，才不會被後來的泡泡蓋住
    trades.forEach(({ size }, i) => {
      if (size < BIG) return

      const [x, y] = place(i)

      pen.text(String(size), x, y + 3.2, { align: 'center', size: 9, weight: 800 })
    })
  }

  /** 買賣各占幾成 */
  const drawShare = (buyName: string, sellName: string) => {
    const amount = (isBuy: boolean) => trades.reduce((sum, trade) => sum + (trade.isBuy === isBuy ? trade.size : 0), 0)
    const [bought, sold] = [amount(true), amount(false)]
    const share = bought / (bought + sold)

    pen.text(`${buyName} ${Math.round(share * 100)}%`, 0, 12, { color: WARM.green })
    pen.text(`${sellName} ${100 - Math.round(share * 100)}%`, DESIGN[0], 12, { color: WARM.red, align: 'right' })
    pen.rect(0, 18, DESIGN[0] * share - 1, 5, WARM.green)
    pen.rect(DESIGN[0] * share + 1, 18, DESIGN[0] * (1 - share) - 1, 5, WARM.red)
  }

  /** 最新的幾筆，新的從上面進來 */
  const drawList = (buyName: string, sellName: string) => {
    for (let i = 0; i < LIST.count; i++) {
      const trade = trades[trades.length - 1 - i]
      const y = LIST.top + i * LIST.height
      const color = colorOf(trade)

      ctx.globalAlpha = 1 - i * 0.15
      if (!i) pen.rect(0, y - 1, DESIGN[0], LIST.height - 2, translucent(color, 0.35 * clamp(1 - sinceLast / 0.6)))
      pen.text(`#${trade.id}`, 4, y + 11, { color: WARM.dim, weight: 400 })
      pen.text(trade.isBuy ? buyName : sellName, 78, y + 11, { color })
      pen.text(String(trade.size), 170, y + 11, { align: 'right' })
      pen.rect(182, y + 4.5, Math.max(1, Math.sqrt(trade.size) * 4), 6, translucent(color, 0.7))
      pen.text(trade.price.toFixed(2), DESIGN[0] - 4, y + 11, { align: 'right', weight: 400 })
    }

    ctx.globalAlpha = 1
  }

  follow(0, true)

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const { speed = 1, labels: { buy = '', sell = '', average = '', count = '' } = {} } = params()

      sinceLast += dt * speed

      const shift = advance(dt * speed)

      follow(dt, still)

      const middle = weightedPrice(trades)

      drawShare(buy, sell)
      pen.text(`┄ ${average} ${middle.toFixed(2)}`, DESIGN[0] / 2, 12, { color: WARM.amber, align: 'center' })
      pen.clip([CHART.left, CHART.top, CHART.right - CHART.left, CHART.bottom - CHART.top], () => {
        for (let i = 1; i < 5; i++) {
          const y = mix(CHART.top, CHART.bottom, i / 5)

          pen.line([CHART.left, y], [CHART.right, y], WARM.grid)
        }

        drawBubbles(shift)
        pen.line([CHART.left, toY(middle)], [CHART.right, toY(middle)], WARM.amber, 1.2, [5, 4])
      })
      drawProfile(pen)
      pen.line([0, LIST.top - 8], [DESIGN[0], LIST.top - 8], WARM.grid)
      pen.text(fill(count, { count: SHOWN }), CHART.right + 6, CHART.bottom + 10, { color: WARM.dim, size: 8.6 })
      drawList(buy, sell)
    },
  }
})
