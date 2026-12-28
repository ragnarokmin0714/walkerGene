import { createDeskPen, signedPercent, WARM } from '../core/desk'
import { clamp } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker } from '../core/ticker'
import { BINS, createStudy, TRACE, TUNED, type Study } from './model'
import type { EdgeChainsParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const MONEY = { top: 16, height: 84 }
const CHART = { top: 124, height: 92 }
const TRACES = { x: 0, width: 160 }
const HILL = { x: 176, width: 160 }
const COLORS = [WARM.cyan, WARM.orange, WARM.green, WARM.amber]
const EVERY = 0.045
/** 抽到這麼多次就換一批新的資料 */
const ENOUGH = 3200
/** 賺賠那條線畫幾秒 */
const DRAW = 3.5

/** 上面：調過的日子一路往上，換成新的日子就未必 */
function drawMoney(pen: Pen, { money }: Study, share: number) {
  const [low, high] = [Math.min(0, ...money), Math.max(...money)]
  const bottom = MONEY.top + MONEY.height
  const split = TUNED / (money.length - 1) * WIDTH
  const path = money.map((value, i): Point => [
    i / (money.length - 1) * WIDTH, bottom - 4 - (value - low) / (high - low || 1) * (MONEY.height - 22),
  ])
  const shown = path.slice(0, Math.max(2, Math.ceil(share * path.length)))
  const [x, y] = shown[shown.length - 1]
  const [tuned, fresh] = [money[TUNED - 1], money[money.length - 1] - money[TUNED - 1]]

  pen.rect(split, MONEY.top, WIDTH - split, MONEY.height, translucent(WARM.red, 0.13))

  for (const [part, color] of [[shown.slice(0, TUNED), WARM.amber], [shown.slice(TUNED - 1), WARM.red]] as const) {
    if (part.length < 2) continue

    pen.area([...part, [part[part.length - 1][0], bottom], [part[0][0], bottom]], translucent(color, 0.13))
    pen.poly(part, color, 1.8)
  }

  pen.glow(x, y, 12, share < 1 ? WARM.amber : WARM.red)
  pen.disc(x, y, 2.6, '#ffffff')
  pen.text(signedPercent(tuned, 0), 4, MONEY.top + 13, { size: 11, color: WARM.amber, weight: 800 })
  if (share < 1) return

  pen.text(signedPercent(fresh, 0), WIDTH - 4, MONEY.top + 13, { size: 11, color: WARM.red, align: 'right', weight: 800 })
}

/** 左下：四條鏈各自亂走，最後都在同一帶打轉，才表示猜得可信 */
function drawTraces(pen: Pen, { traces, low, high }: Study) {
  const { x, width } = TRACES
  const toY = (value: number) => CHART.top + CHART.height * clamp((high - value) / (high - low), 0.01, 0.99)

  pen.rect(x, CHART.top, width, CHART.height, 'rgba(255,255,255,.035)')
  traces.forEach((trace, i) => {
    if (trace.length > 1) pen.poly(trace.map((value, k): Point => [x + k / (TRACE - 1) * width, toY(value)]), translucent(COLORS[i], 0.8), 1.1)
  })
  pen.line([x, toY(0)], [x + width, toY(0)], WARM.red, 1.4)
}

/** 右下：所有鏈走過的地方疊成的山，零的左邊是沒有優勢 */
function drawHill(pen: Pen, { bins, low, high }: Study) {
  const { x, width } = HILL
  const pitch = width / BINS
  const bottom = CHART.top + CHART.height
  const most = Math.max(...bins, 1)
  const zero = x - low / (high - low) * width

  bins.forEach((count, i) => {
    const height = count / most * (CHART.height - 16)
    const isUp = low + (i + 0.5) / BINS * (high - low) > 0

    pen.rect(x + i * pitch, bottom - height, pitch - 0.8, height, isUp ? WARM.green : WARM.red)
  })
  pen.rect(zero - 0.8, CHART.top + 8, 1.6, CHART.height - 8, '#ffffff')
  pen.text('0', zero, CHART.top + 5, { align: 'center', weight: 800 })
}

export default defineSketch<EdgeChainsParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 8)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const edge = clamp(initial.edge ?? 0.05, -0.3, 0.5)
  let { study, advance } = createStudy(random, edge)
  let time = 0
  const tick = createTicker(EVERY, () => {
    if (study.draws < ENOUGH) advance()
  })

  return {
    design: READOUT,
    settle: 8,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed
      tick(dt * speed)

      if (time > ENOUGH / 4 * EVERY + DRAW) {
        time = 0;
        ({ study, advance } = createStudy(random, edge))
      }

      const share = study.draws ? study.positive / study.draws : 0

      drawMoney(pen, study, clamp(time / DRAW))
      drawTraces(pen, study)
      drawHill(pen, study)
      if (labels.money) pen.text(labels.money, 0, 9, { color: WARM.dim })
      if (labels.chains) pen.text(labels.chains, 0, 118, { color: WARM.dim })
      if (labels.none) pen.text(labels.none, HILL.x, 230, { color: WARM.red })
      if (!labels.some) return

      pen.text(fill(labels.some, { share: `${Math.round(share * 100)}%` }), WIDTH, 230, { color: WARM.green, align: 'right', weight: 800 })
    },
  }
})
