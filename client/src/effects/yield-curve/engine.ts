import { createDeskPen, WARM } from '../core/desk'
import { clamp, mix, smooth, wave } from '../core/math'
import { translucent } from '../core/pen'
import { defineSketch } from '../core/sketch'
import type { YieldCurveParams, YieldFrame } from './types'
import type { Point } from '../core/types'

const WIDTH = 260
const HEIGHT = 232
/** 多寫一行差距時要加高多少，以及那行字的位置 */
const GAP = { height: 24, y: 246 }
/** 四個期限在橫軸上的位置 */
const TERM_X = [35, 116, 173, 238]
const TERMS = ['3M', '5Y', '10Y', '30Y'] as const
/** 三個月與十年是第幾個期限 */
const [SHORT, LONG] = [0, 2]
/** 0% 的位置、每 1% 多高，以及畫哪幾條格線 */
const FLOOR = 204
const PERCENT = 28
const LEVELS = [0, 2, 4, 6]
/** 每秒走幾步；走到底之後停幾步再從頭開始 */
const PACE = 5
const PAUSE = 14
/** 往回看幾步，每隔幾步留一條淡淡的線 */
const TRAIL = { reach: 24, every: 3 }
/** 補滿的步數上下起伏多少 % */
const WOBBLE = 0.06

const toY = (rate: number): number => FLOOR - rate * PERCENT
const isInverted = (rates: readonly number[]): boolean => rates[LONG] < rates[SHORT]
const toneOf = (rates: readonly number[]): string => (isInverted(rates) ? WARM.red : WARM.orange)
const toPoints = (rates: readonly number[]): Point[] => rates.map((rate, i): Point => [TERM_X[i], toY(rate)])

/** 把每兩張之間補滿，整段變成一步一張 */
function expand(frames: readonly YieldFrame[]) {
  let step = 0

  return frames.flatMap(({ name, rates, steps = 1 }, i) => {
    const next = frames[i + 1]
    const count = next ? steps : 1

    return Array.from({ length: count }, (_, k) => {
      const at = step++

      return {
        name,
        rates: count === 1
          ? rates
          : rates.map((rate, term) =>
            mix(rate, next.rates[term], smooth(k / count)) + WOBBLE * wave(at * 0.9, term + 1)),
      }
    })
  })
}

export default defineSketch<YieldCurveParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const steps = expand(initial.frames)
  const last = steps.length - 1
  const hasGap = Boolean(initial.labels?.gap)
  let time = 0

  /** 剛剛走過的樣子，越久越淡 */
  const drawTrail = (current: number) => {
    for (let k = Math.max(0, current - TRAIL.reach); k < current; k += TRAIL.every) {
      const { rates } = steps[k]

      pen.poly(toPoints(rates), translucent(toneOf(rates), 0.1 + 0.25 * (1 - (current - k) / TRAIL.reach)), 1)
    }
  }

  const drawCurve = (rates: readonly number[]) => {
    const points = toPoints(rates)
    const tone = toneOf(rates)

    pen.area([...points, [TERM_X[3], FLOOR], [TERM_X[0], FLOOR]], translucent(tone, 0.16))
    pen.poly(points, tone, 2.4)

    points.forEach(([x, y], i) => {
      pen.disc(x, y, 3.2, '#fff')
      pen.text(rates[i].toFixed(2), clamp(x, 44, 234), y - 9, { size: 10, align: 'center' })
    })
  }

  return {
    design: [WIDTH, hasGap ? HEIGHT + GAP.height : HEIGHT],
    frame: (_, dt) => {
      const { speed = 1, labels: { title = '', terms = TERMS, gap = '', inverted = '' } = {} } = params()

      time += dt * speed

      const at = time * PACE % (steps.length + PAUSE)
      const current = Math.min(last, Math.floor(at))
      const { name, rates: from } = steps[current]
      const { rates: to } = steps[Math.min(current + 1, last)]
      const rates = from.map((rate, i) => mix(rate, to[i], current < last ? at - current : 0))

      pen.text(title, 11, 21, { size: 8.7, color: WARM.dim, weight: 400 })
      pen.text(name, 248, 22, { size: 10.8, align: 'right' })

      for (const level of LEVELS) {
        pen.line([30, toY(level)], [246, toY(level)], WARM.grid)
        pen.text(String(level), 23, toY(level) + 3, { size: 8.6, color: WARM.faint, align: 'right', weight: 400 })
      }

      drawTrail(current)
      drawCurve(rates)
      terms.forEach((term, i) => pen.text(term, TERM_X[i], 219, { color: WARM.dim, align: 'center', weight: 400 }))
      if (!hasGap) return

      const difference = `${isInverted(rates) ? '' : '+'}${(rates[LONG] - rates[SHORT]).toFixed(2)}`

      pen.text(gap, 11, GAP.y, { size: 10, color: WARM.dim, weight: 400 })
      pen.text(isInverted(rates) ? `${difference} ${inverted}` : difference, 248, GAP.y, {
        size: 10, color: isInverted(rates) ? WARM.red : WARM.green, align: 'right',
      })
    },
  }
})
