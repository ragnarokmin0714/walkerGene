import { createLayer } from '../core/layer'
import { clamp } from '../core/math'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createFilter, RESAMPLE_AT, STEPS } from './model'
import type { ParticleFilterParams } from './types'
import type { Point } from '../core/types'

type Model = ReturnType<typeof createFilter>['model']

const WIDTH = 299
const STEP = WIDTH / (STEPS - 2)
const CLOUD = { height: 150, zero: 62, unit: 19 }
const RETURNS = { top: 160, height: 74, zero: 197, unit: 10.5 }
/** 粒子再多，也只畫大約這麼多條，不然會糊成一片 */
const MAX_LINES = 210
/** 圖層左右各多留一點，捲動時邊緣才不會缺一角 */
const BLEED = 7
/** 右邊的分布：從 10 開始，每 5 像素一格 */
const BINS = { count: 26, top: 10, pitch: 5 }
const METER = { x: 323, y: 174, width: 8, height: 58 }
const WIDE = 1.96
const WHITE = '#fff'
const LINE = '#46f0cb'

const toCloudY = (value: number): number => CLOUD.zero - value * CLOUD.unit
const toReturnY = (value: number): number => RETURNS.zero - value * RETURNS.unit

/** 粒子走過的路、它們的平均，以及真正的答案（虛線） */
function createCloud(pen: ReadoutPen) {
  const layer = createLayer(WIDTH + BLEED * 2, CLOUD.height)

  const paint = (paths: Model['paths']) => (ctx: CanvasRenderingContext2D) => {
    const stride = Math.max(1, Math.round(paths.length / MAX_LINES))

    ctx.lineWidth = 0.7
    ctx.strokeStyle = 'rgba(43,212,176,.17)'

    for (let i = 0; i < paths.length; i += stride) {
      ctx.beginPath()
      paths[i].forEach((value, k) => ctx.lineTo((k - 1) * STEP + BLEED, toCloudY(value)))
      ctx.stroke()
    }
  }

  return ({ paths, steps, history }: Model, slide: number, ratio: number) => {
    const toX = (i: number) => (i - 1 - slide) * STEP
    const guess = history.map((step, i): Point => [toX(i), toCloudY(step.guess)])

    pen.grid([0, 0, WIDTH, CLOUD.height], 8, 5)
    history.forEach(({ resampled }, i) => {
      if (!resampled) return

      const x = toX(i)

      pen.line([x, 0], [x, CLOUD.height], 'rgba(255,255,255,.18)')
      pen.area([[x - 3.4, CLOUD.height], [x + 3.4, CLOUD.height], [x, CLOUD.height - 7]], TONE.teal)
    })
    pen.ctx.drawImage(layer(steps, ratio, paint(paths)), -slide * STEP - BLEED, 0, WIDTH + BLEED * 2, CLOUD.height)
    pen.poly(guess, 'rgba(43,212,176,.35)', 5)
    pen.poly(guess, LINE, 2)
    pen.poly(history.map(({ hidden }, i): Point => [toX(i), toCloudY(hidden)]), WHITE, 1.3, [3, 3])
  }
}

/** 右緣：粒子現在落在哪裡，越多越長 */
function drawSpread(pen: ReadoutPen, { paths, weights, history }: Model) {
  const bins = new Float32Array(BINS.count)

  paths.forEach((path, i) => {
    const bin = Math.floor((toCloudY(path[STEPS - 1]) - BINS.top) / BINS.pitch)

    bins[clamp(bin, 0, BINS.count - 1)] += weights[i]
  })
  bins.forEach((share, i) => {
    pen.rect(WIDTH + 1, BINS.top + i * BINS.pitch, Math.min(34, share * 130), 4.2, TONE.teal)
  })
  pen.line([WIDTH, 0], [WIDTH, CLOUD.height], 'rgba(255,255,255,.7)')
  pen.ring(WIDTH, toCloudY(history[history.length - 1].guess), 5, WHITE, 1.6)
}

/** 下面：實際看到的漲跌，和推測的範圍；跑出範圍的標成紅色 */
function drawReturns(pen: ReadoutPen, history: Model['history'], slide: number) {
  const toX = (i: number) => (i - 1 - slide) * STEP
  const reach = history.map(({ guess }) => WIDE * Math.exp(guess / 2))
  const upper = reach.map((value, i): Point => [toX(i), toReturnY(value)])
  const lower = reach.map((value, i): Point => [toX(i), toReturnY(-value)])

  pen.area([...upper, ...[...lower].reverse()], 'rgba(43,212,176,.13)')
  pen.poly(upper, TONE.teal, 1.3)
  pen.poly(lower, TONE.teal, 1.3)
  history.forEach(({ seen }, i) => {
    pen.rect(
      toX(i) - 2,
      Math.min(RETURNS.zero, toReturnY(seen)),
      4,
      Math.max(1, Math.abs(seen) * RETURNS.unit),
      Math.abs(seen) > reach[i] ? TONE.red : '#b9bfd0',
    )
  })
}

function drawMeter(pen: ReadoutPen, useful: number) {
  const { x, y, width, height } = METER
  const filled = height * useful

  pen.rect(x, y, width, height, '#151726')
  pen.rect(x, y + height - filled, width, filled, useful < RESAMPLE_AT ? TONE.red : TONE.teal)
  pen.line([x - 3, y + height / 2], [x + 11, y + height / 2], WHITE)
}

export default defineSketch<ParticleFilterParams>(({ ctx, env, initial, params }) => {
  const { seed = 11, points = 420, sway = 0.3 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createFilter(createRandom(seed), points, sway)
  const drawCloud = createCloud(pen)

  return {
    design: READOUT,
    frame: ({ ratio }, dt) => {
      const { speed = 1, labels = {} } = params()
      const slide = advance(dt * speed)

      pen.clip([0, 0, WIDTH, CLOUD.height], () => drawCloud(model, slide, ratio))
      drawSpread(pen, model)
      pen.note(labels.hidden, 4, 12)
      pen.clip([0, RETURNS.top, WIDTH + 4, RETURNS.height], () => drawReturns(pen, model.history, slide))
      pen.note(labels.seen, 4, 169)
      pen.note(labels.useful, 334, 169, { align: 'right' })
      drawMeter(pen, model.useful)
    },
  }
})
