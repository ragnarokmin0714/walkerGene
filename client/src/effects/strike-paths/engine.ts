import { createDayPen, DAY } from '../core/daylight'
import { clamp, ease, mix } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { chanceAbove, createRound, outlook, PAST, STEPS } from './model'
import type { StrikePathsParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 236] as const
const PLOT = { left: 2, right: 288, top: 22, bottom: 214 }
const BARS = { left: 298, right: 386, count: 30 }
/** 每秒走幾步；收盤之後停幾秒再開下一回合 */
const [PACE, REST] = [3.6, 2.2]

export default defineSketch<StrikePathsParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 9)
  const open = (start: number) => createRound(random, start, params().spread ?? 1, params().gap ?? 0)
  let round = open(100)
  let step = PAST
  let time = 0
  let paths = outlook(round, step)
  let chance = chanceAbove(paths, round.strike)
  let bars = Array.from({ length: BARS.count }, () => 0)

  /** 上下各留多少：看得到線，也看得到大部分的路 */
  const reach = () => (params().spread ?? 1) * Math.sqrt(STEPS) * 2.1
  const middle = () => round.real[PAST]
  const toY = (price: number) => mix(PLOT.bottom, PLOT.top, clamp((price - middle()) / reach() / 2 + 0.5))
  const toX = (at: number) => mix(PLOT.left, PLOT.right, at / (STEPS - 1))

  const turn = (now: number) => {
    if (now === step) return

    step = now
    paths = outlook(round, step)
    chance = chanceAbove(paths, round.strike)
    params().onChance?.(chance)
  }

  const advance = (dt: number) => {
    time += dt * (params().speed ?? 1)

    const over = (STEPS - 1 - PAST) / PACE

    if (time > over + REST) {
      round = open(round.real[STEPS - 1])
      time = 0
      step = -1
    }

    turn(Math.min(STEPS - 1, PAST + Math.floor(time * PACE)))
  }

  /** 還沒走的路：同一個顏色一筆畫完，比一條一條畫快很多 */
  const drawPaths = () => {
    for (const isAbove of [false, true]) {
      ctx.beginPath()
      for (const path of paths) {
        if (path[path.length - 1] >= round.strike !== isAbove) continue

        ctx.moveTo(toX(step), toY(path[0]))
        for (let i = 1; i < path.length; i++) ctx.lineTo(toX(step + i), toY(path[i]))
      }
      ctx.strokeStyle = translucent(isAbove ? DAY.green : DAY.red, 0.3)
      ctx.lineWidth = 0.8
      ctx.stroke()
    }
  }

  /** 右邊：收盤時各落在哪個高度 */
  const drawBars = (still: boolean, dt: number) => {
    const height = (PLOT.bottom - PLOT.top) / BARS.count
    const counts = bars.map(() => 0)

    for (const path of paths) counts[Math.min(BARS.count - 1, Math.floor((toY(path[path.length - 1]) - PLOT.top) / height))]++

    const most = Math.max(...counts)

    bars = bars.map((bar, i) => still ? counts[i] / most : ease(bar, counts[i] / most, dt, 0.12))
    bars.forEach((bar, i) => {
      const y = PLOT.top + i * height

      pen.rect(BARS.left, y + 0.7, (BARS.right - BARS.left) * bar, height - 1.4, y + height / 2 < toY(round.strike) ? DAY.green : DAY.red)
    })
    pen.line([BARS.left - 4, PLOT.top], [BARS.left - 4, PLOT.bottom], DAY.line)
  }

  return {
    design: DESIGN,
    settle: 4,
    frame: ({ still }, dt) => {
      const { labels: { past = '', now = '', close = '', strike = '', chance: says = '' } = {} } = params()

      advance(dt)
      for (const k of [0.25, 0.5, 0.75]) pen.line([PLOT.left, mix(PLOT.top, PLOT.bottom, k)], [PLOT.right, mix(PLOT.top, PLOT.bottom, k)], DAY.line)
      drawPaths()
      drawBars(still, dt)

      const [x, y] = [toX(step), toY(round.real[step])]
      const walked = round.real.slice(0, step + 1).map((price, i): Point => [toX(i), toY(price)])
      const line = toY(round.strike)

      pen.line([PLOT.left, line], [BARS.right, line], DAY.amber, 1.5, [5, 3])
      pen.line([x, PLOT.top - 6], [x, PLOT.bottom], DAY.dim, 1, [2, 3])
      pen.poly(walked, DAY.blue, 2)
      pen.glow(x, y, 12, DAY.blue, 0.8)
      pen.disc(x, y, 4, DAY.card)
      pen.ring(x, y, 4, DAY.blue, 1.8)
      if (strike) {
        pen.box([PLOT.left, line - 7.5, pen.widthOf(strike, { weight: 700 }) + 10, 15], { fill: DAY.card, stroke: DAY.amber, radius: 4 })
        pen.text(strike, PLOT.left + 5, line + 3.5, { color: DAY.amber, weight: 700 })
      }
      pen.text(past, PLOT.left, DESIGN[1] - 6, { color: DAY.dim })
      if (step < STEPS - 12 && x > 70) pen.text(now, x, DESIGN[1] - 6, { color: DAY.blue, align: 'center', weight: 700 })
      pen.text(close, PLOT.right, DESIGN[1] - 6, { color: DAY.dim, align: 'right' })
      pen.text(fill(says, { value: `${Math.round(chance * 100)}%` }), DESIGN[0], 12, { align: 'right', size: 13, weight: 800, color: chance >= 0.5 ? DAY.green : DAY.red })
    },
  }
})
