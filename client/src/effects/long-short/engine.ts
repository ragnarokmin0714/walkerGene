import { createDeskPen, signedPercent, WARM } from '../core/desk'
import { ease, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker, warmUp } from '../core/ticker'
import { createBook, SHOWN, turnover } from './model'
import type { LongShortParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 340] as const
const CHART = { left: 0, right: 268, top: 24, bottom: 316 }
const LIST = { left: 284, top: 34 }
const PITCH = (CHART.right - CHART.left) / (SHOWN - 1)
const EVERY = 0.16
/** 同一項看漲、看跌各用一組深淺，才看得出是誰換了邊 */
const LONG = ['#fff1c9', '#3ddc7f', '#9be26a', '#ffc24a', '#1fa765', '#d8e98a', '#ff9f45', '#79d9b0']
const SHORT = ['#ff4d5e', '#c9304a', '#ff7d6b', '#a32244', '#ee5a3c', '#d4405f', '#7f1d3b', '#ff9a86']

export default defineSketch<LongShortParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const { names = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], smoothness = 0.6 } = initial
  const { days, next } = createBook(createRandom(initial.seed ?? 9), names.length, smoothness)
  const advance = createTicker(EVERY, next)
  /** 右邊每一項的高度；名次換了就滑過去 */
  let rows = names.map((_, i) => i)

  warmUp(SHOWN + 60, next)

  const middle = (CHART.top + CHART.bottom) / 2
  /** 全部押同一邊時，剛好疊滿那一半 */
  const tall = (CHART.bottom - CHART.top) / 2

  /** 從零往外疊：side 是 1 就疊看漲的，-1 疊看跌的 */
  const drawSide = (side: 1 | -1, shift: number) => {
    const base = days.map(() => 0)

    names.forEach((_, item) => {
      const inner = days.map((_, day): Point => [CHART.right - (days.length - 1 - day + shift - 1) * PITCH, middle - side * base[day] * tall])

      days.forEach((day, i) => {
        base[i] += Math.max(0, day[item] * side)
      })

      const outer = inner.map(([x], day): Point => [x, middle - side * base[day] * tall])

      pen.area([...inner, ...outer.toReversed()], (side > 0 ? LONG : SHORT)[item % LONG.length])
      pen.poly(outer, 'rgba(10,6,4,.55)', 0.8)
    })
  }

  const drawList = (dt: number, still: boolean) => {
    const now = days[days.length - 1]
    const order = names.map((_, i) => i).sort((a, b) => now[b] - now[a])

    rows = rows.map((row, i) => (still ? order.indexOf(i) : ease(row, order.indexOf(i), dt, 0.14)))
    names.forEach((name, i) => {
      const y = LIST.top + rows[i] * 33
      const [value, isLong] = [now[i], now[i] >= 0]
      const color = (isLong ? LONG : SHORT)[i % LONG.length]

      pen.text(name, LIST.left, y + 8, { size: 10.5, weight: 700 })
      pen.text(signedPercent(value * 100, 0), DESIGN[0], y + 8, { size: 10.5, align: 'right', color: isLong ? WARM.green : WARM.red })
      pen.rect(LIST.left, y + 13, mix(2, DESIGN[0] - LIST.left, Math.min(1, Math.abs(value) * 2.4)), 6, color)
    })
  }

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const { speed = 1, labels: { long = '', short = '', turnover: traded = '' } = {} } = params()
      const shift = advance(dt * speed)

      pen.clip([CHART.left, CHART.top, CHART.right - CHART.left, CHART.bottom - CHART.top], () => {
        drawSide(1, shift)
        drawSide(-1, shift)
        pen.line([CHART.left, middle], [CHART.right, middle], '#0d0805', 2)
      })
      pen.text(`▲ ${long}`, CHART.left, 14, { color: WARM.green, size: 10.5 })
      pen.text(`▼ ${short}`, CHART.left, DESIGN[1] - 9, { color: WARM.red, size: 10.5 })
      pen.text(fill(traded, { share: `${(turnover(days) * 100).toFixed(1)}%` }), CHART.right, DESIGN[1] - 9, { color: WARM.dim, align: 'right' })
      drawList(dt, still)
    },
  }
})
