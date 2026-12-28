import { createDeskPen, WARM } from '../core/desk'
import { clamp, ease } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { accumulate, createReturnStream } from '../core/series'
import { defineSketch } from '../core/sketch'
import type { WaterLineParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const CHART = { top: 16, height: 164, width: 320 }
const STEPS = 420
/** 畫完一條幾秒，畫完停幾秒 */
const DRAW = 14
const HOLD = 2.5
const TEAL = '#5df0d0'
const PINK = '#ff5d8a'
const FOLLOW = 0.35

const money = (value: number): string =>
  `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`

/** 到目前為止最高到哪裡、從高點最多跌掉多少 */
function extremes(values: readonly number[]) {
  let [high, drop] = [0, 0]

  for (const value of values) {
    high = Math.max(high, value)
    drop = Math.max(drop, high - value)
  }

  return { high, drop }
}

export default defineSketch<WaterLineParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 17)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const lean = clamp(initial.lean ?? 0.15, -1, 1)
  const prepare = () => {
    const next = createReturnStream(random, 90)

    return accumulate(Array.from({ length: STEPS }, () => next() + lean * 14))
  }
  let values = prepare()
  let time = 0
  /** 圖的上下緣慢慢跟上，線才不會突然跳一下 */
  let [low, high] = [-200, 400]

  /** 水面以上一個顏色，以下另一個顏色 */
  const drawSide = (path: readonly Point[], zero: number, isUp: boolean) => {
    const color = isUp ? TEAL : PINK
    const area = isUp
      ? [0, CHART.top - 4, WIDTH, zero - CHART.top + 4] as const
      : [0, zero, WIDTH, CHART.top + CHART.height - zero + 4] as const

    pen.clip(area, () => {
      pen.area([...path, [path[path.length - 1][0], zero], [path[0][0], zero]], translucent(color, 0.16))
      pen.poly(path, translucent(color, 0.2), 5)
      pen.poly(path, color, 1.5)
    })
  }

  return {
    design: READOUT,
    settle: 9,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed

      if (time > DRAW + HOLD) {
        time = 0
        values = prepare()
      }

      const shown = values.slice(0, Math.max(2, Math.ceil(clamp(time / DRAW) * STEPS)))
      const [floor, ceiling] = [Math.min(-200, ...shown) * 1.08, Math.max(400, ...shown) * 1.08]

      low = still ? floor : ease(low, floor, dt, FOLLOW)
      high = still ? ceiling : ease(high, ceiling, dt, FOLLOW)

      const toY = (value: number) => CHART.top + CHART.height * (high - value) / (high - low)
      const path = shown.map((value, i): Point => [i / (STEPS - 1) * CHART.width, toY(value)])
      const [x, y] = path[path.length - 1]
      const { high: best, drop } = extremes(shown)

      for (let i = 0; i <= 6; i++) pen.line([i * 56, CHART.top], [i * 56, CHART.top + CHART.height], 'rgba(255,255,255,.06)')
      drawSide(path, toY(0), true)
      drawSide(path, toY(0), false)
      pen.line([0, toY(0)], [WIDTH, toY(0)], 'rgba(255,255,255,.55)', 1, [4, 3])
      pen.glow(x, y, 14, '#ffffff', 0.8)
      pen.line([x - 7, y], [x + 7, y], '#ffffff', 1)
      pen.line([x, y - 7], [x, y + 7], '#ffffff', 1)
      if (labels.title) pen.text(labels.title, 0, 9, { color: WARM.dim })
      pen.text(money(shown[shown.length - 1]), WIDTH, 10, { size: 12, align: 'right', weight: 800 })

      for (const [label, value, color, row] of [[labels.high, money(best), TEAL, 0], [labels.drop, money(-drop), PINK, 1]] as const) {
        const line = 203 + row * 20

        if (label) pen.text(label, 0, line, { size: 11, color: WARM.dim })
        pen.text(value, WIDTH, line, { size: 12, color, align: 'right', weight: 800 })
      }
    },
  }
})
