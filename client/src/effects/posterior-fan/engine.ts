import { createBitmap, createLayer } from '../core/layer'
import { clamp } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { AHEAD, createFan, LENGTH_RANGE, NOISE_RANGE, PAST, TRIED } from './model'
import { kernel } from './signal'
import type { PosteriorFanParams } from './types'
import type { Point } from '../core/types'

type Model = ReturnType<typeof createFan>['model']
type Labels = NonNullable<PosteriorFanParams['labels']>

const FAN = [0, 0, 334, 150] as const
/** 現在這一刻的位置；往右是推測 */
const NOW = 202
const STEP = NOW / PAST
/** 白色誤差線標的是幾步以後，以及 95% 的範圍是幾倍標準差 */
const TARGET = 6
const WIDE = 1.96
const KERNEL = { x: 0, y: 159, size: 74, cells: 37 }
const TABLE = [82, 159, 252, 74] as const
const WHITE = '#fff'

const toY = (value: number): number => 74 - value * 25

/** 扇形、每一種可能的走法、平均，以及量到的點 */
function drawFan(pen: ReadoutPen, { posterior, quotes, truth }: Model, gap: string | undefined, slide: number) {
  const { mean, deviation, paths } = posterior
  const toX = (i: number) => NOW + (i - PAST - slide) * STEP
  const line = (values: readonly number[]) => values.map((value, i): Point => [toX(i), toY(value)])
  const middle = line(mean)
  const future = pen.ctx.createLinearGradient(NOW, 0, FAN[2], 0)

  future.addColorStop(0, 'rgba(60,150,190,.32)')
  future.addColorStop(1, 'rgba(40,100,140,.10)')
  pen.grid(FAN, 8, 5)
  pen.rect(NOW, 0, FAN[2] - NOW, FAN[3], future)
  pen.area([
    ...line(mean.map((value, i) => value + WIDE * deviation[i])),
    ...line(mean.map((value, i) => value - WIDE * deviation[i])).reverse(),
  ], 'rgba(92,200,238,.17)')
  paths.forEach((path, i) => {
    pen.poly(line(path), i % 4 ? 'rgba(110,205,240,.42)' : 'rgba(215,235,250,.42)', 0.8)
  })
  pen.poly(middle, 'rgba(92,200,238,.35)', 5)
  pen.poly(middle, TONE.cyan, 2)
  pen.poly(line(truth.slice(-PAST - 1)), 'rgba(255,255,255,.75)', 1, [3, 3])

  const recent = quotes.slice(-PAST - 1)

  recent.forEach((quote, i) => {
    if (quote !== null) pen.disc(toX(i), toY(quote), 2.1, WHITE)
    pen.rect(toX(i) - STEP * 0.8, 146, STEP * 0.72, 3.4, quote === null ? TONE.red : TONE.green)
  })

  const silent = recent.findIndex((quote, i) => quote === null && i > 3)

  if (gap && silent > 0) pen.text(gap, toX(silent + 2), 140, { size: 7.5, color: TONE.red, align: 'center' })
}

/** 現在的直線、幾步以後的誤差線，以及右邊緣的幾個落點 */
function drawForecast(pen: ReadoutPen, { posterior: { mean, deviation, paths } }: Model) {
  const x = NOW + TARGET * STEP
  const [middle = 0, reach = 0] = [mean[PAST + TARGET], WIDE * deviation[PAST + TARGET]]
  const [low, high] = [toY(middle - reach), toY(middle + reach)]

  pen.line([NOW, 0], [NOW, FAN[3]], WHITE, 1.4)
  pen.line([x, low], [x, high], WHITE, 1.6)
  for (const y of [low, high]) pen.line([x - 4, y], [x + 4, y], WHITE, 1.6)
  for (const path of paths.slice(0, 5)) pen.disc(331, toY(path[PAST + AHEAD]), 2, TONE.cyan)
}

/** 每兩步之間有多像；越靠近對角線越亮 */
function paintKernel(ctx: CanvasRenderingContext2D, length: number) {
  ctx.fillStyle = '#05070f'
  ctx.fillRect(0, 0, KERNEL.size, KERNEL.size)

  for (let i = 0; i < KERNEL.cells; i++) {
    for (let j = 0; j < KERNEL.cells; j++) {
      const alike = kernel(i - j, length * 0.55) ** 1.6

      if (alike <= 0.02) continue

      ctx.fillStyle = alike > 0.93 ? '#e8f4ff' : translucent('#3d7dff', alike)
      ctx.fillRect(i * 2, j * 2, 2.1, 2.1)
    }
  }
}

/** 平滑度（橫）和雜訊（直）的每一種組合有多可能，最亮的地方就是答案 */
function createTable(pen: ReadoutPen) {
  const [x, y, width, height] = TABLE
  const layer = createLayer(width, height)
  const bitmap = createBitmap(TRIED.lengths, TRIED.noises)
  const at = (value: number, [low, high]: readonly [number, number]) => Math.log(value / low) / Math.log(high / low)

  const paint = (table: Float64Array) => (ctx: CanvasRenderingContext2D) => {
    const top = Math.max(...table)
    const image = bitmap((index, pixels, offset) => {
      const share = Math.exp((table[index] - top) * 0.34)

      pixels[offset] = 20 + 210 * share ** 5
      pixels[offset + 1] = 40 + 200 * share ** 2
      pixels[offset + 2] = 255
      pixels[offset + 3] = 255 * clamp(share * 1.15 - 0.04)
    })

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, width, height)
  }

  return ({ table, guess, steps }: Model, actual: { smoothness: number, noise: number }, ratio: number) => {
    const trueX = x + width * at(actual.smoothness, LENGTH_RANGE)
    const trueY = y + height * at(actual.noise, NOISE_RANGE)

    pen.ctx.drawImage(layer(steps, ratio, paint(table)), x, y, width, height)
    pen.line([trueX, y + 14], [trueX, y + height], 'rgba(255,255,255,.5)', 1, [2, 3])
    pen.line([x, trueY], [x + width, trueY], 'rgba(255,255,255,.35)', 1, [2, 3])
    pen.disc(x + width * at(guess.length, LENGTH_RANGE), y + height * at(guess.noise, NOISE_RANGE), 2.6, WHITE)
  }
}

function drawLabels(pen: ReadoutPen, { history, now, forecast, likelihood }: Labels) {
  pen.note(history, 4, 12)
  pen.note(now, 198, 12, { color: WHITE, align: 'right' })
  pen.note(forecast, 331, 12, { color: TONE.cyan, align: 'right' })
  pen.note(likelihood, 90, 169)
}

export default defineSketch<PosteriorFanParams>(({ ctx, env, initial, params }) => {
  const { seed = 11, smoothness = 8, noise = 0.28, ghosts = 14 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createFan(createRandom(seed), { smoothness, noise, ghosts })
  const similarity = createLayer(KERNEL.size, KERNEL.size)
  const drawTable = createTable(pen)

  return {
    design: READOUT,
    frame: ({ ratio }, dt) => {
      const { speed = 1, labels = {} } = params()
      const slide = advance(dt * speed)

      pen.clip(FAN, () => {
        drawFan(pen, model, labels.gap, slide)
        drawForecast(pen, model)
      })

      const { length } = model.guess
      const matrix = similarity(Math.round(length * 4), ratio, (brush) => paintKernel(brush, length))

      ctx.drawImage(matrix, KERNEL.x, KERNEL.y, KERNEL.size, KERNEL.size)
      pen.box([KERNEL.x + 0.5, KERNEL.y + 0.5, 73, 73], { stroke: '#2a2d42', radius: 0 })
      drawTable(model, { smoothness, noise }, ratio)
      drawLabels(pen, labels)
    },
  }
})
