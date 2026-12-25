import { ASSETS } from '../core/assets'
import { createBitmap, createLayer } from '../core/layer'
import { clamp, mix } from '../core/math'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { AXIS, createSpectrum, toShare, type SpectrumModel } from './model'
import type { NoiseSpectrumParams } from './types'
import type { Matrix } from '../core/linear'
import type { Point } from '../core/types'

type Labels = NonNullable<NoiseSpectrumParams['labels']>

const WIDTH = 334
const BASE = 136
const BAR = WIDTH / AXIS.bins
const TILE = { y: 161, size: 72, pitch: 84 }
/** 整理好的矩陣每秒掃過幾次寬度 */
const WIPE = 1.6
const TICKS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20]

const toX = (value: number): number => toShare(value) * WIDTH
/** 雜訊範圍裡的分布形狀，還沒有縮放到畫面高度 */
const semicircle = (value: number, low: number, high: number): number =>
  Math.sqrt(Math.max(0, (high - value) * (value - low)))

/** 直方圖：藍色落在雜訊的範圍裡，黃色是真的有東西 */
function drawBars(pen: ReadoutPen, { bins, high, low, pooled }: SpectrumModel) {
  const edge = clamp(Math.floor(toShare(high) * AXIS.bins), 0, AXIS.bins - 1)
  const most = Math.max(...bins.slice(0, edge + 1))

  pen.grid([0, 0, WIDTH, BASE], 8, 4)
  bins.forEach((count, i) => {
    if (!count) return

    const isNoise = Math.exp(AXIS.low + (i + 0.5) / AXIS.bins * (AXIS.high - AXIS.low)) < high
    const size = isNoise ? count / most * 104 : Math.min(92, count / pooled * 78)
    const fill = pen.ctx.createLinearGradient(0, BASE - size, 0, BASE)

    fill.addColorStop(0, isNoise ? '#a9dcf2' : '#ffe27a')
    fill.addColorStop(1, isNoise ? '#2f6f8f' : '#c08a10')
    pen.rect(i * BAR + 0.7, BASE - size, BAR - 1.4, size, fill)
  })

  const curve = Array.from({ length: AXIS.bins + 1 }, (_, i) => {
    const value = mix(low, high, i / AXIS.bins)

    return { value, height: semicircle(value, low, high) }
  })
  const peak = Math.max(...curve.map(({ height }) => height))
  const line = curve.map(({ value, height }): Point => [toX(value), BASE - height / peak * 106])

  pen.poly(line, 'rgba(92,200,238,.3)', 5)
  pen.poly(line, TONE.cyan, 1.8)
  pen.line([toX(high), 8], [toX(high), BASE], TONE.red, 1.2, [3, 3])
}

/** 這一次的 32 個值：雜訊是上方浮動的小點，真的那幾個立起來發光 */
function drawValues(pen: ReadoutPen, { values, high }: SpectrumModel, time: number) {
  values.forEach((value, i) => {
    const x = toX(value)

    if (value < high) {
      pen.line([x, BASE], [x, BASE + 5], TONE.cyan)
      pen.disc(x, 26 + 5 * Math.sin(i * 2.4 + time * 1.4), 1.2, '#bfe9fa')

      return
    }

    const y = 28 + 5 * Math.sin(time * 1.2 + i)

    pen.line([x, y], [x, BASE], 'rgba(247,201,52,.35)', 5)
    pen.line([x, y], [x, BASE], TONE.yellow, 1.6)
    pen.glow(x, y, 10, TONE.yellow, 0.8)
    pen.disc(x, y, 3, TONE.yellow)
    pen.ring(x, y, 7 + 2 * Math.sin(time * 2 + i), 'rgba(247,201,52,.5)')
  })

  for (const value of TICKS) {
    pen.text(String(value).replace('0.', '.'), toX(value), 150, { size: 7.4, color: TONE.dim, align: 'center' })
  }
}

/** 相關矩陣畫成一塊方格圖，越像越亮；shown 是由左往右露出幾成 */
function createTile(pen: ReadoutPen) {
  const { y, size } = TILE
  const layer = createLayer(size, size)
  const bitmap = createBitmap(ASSETS, ASSETS)

  const paint = (matrix: Matrix) => (ctx: CanvasRenderingContext2D) => {
    const image = bitmap((i, pixels, at) => {
      const level = clamp(matrix[Math.floor(i / ASSETS)][i % ASSETS]) ** 0.8

      pixels[at] = 14 + 210 * level ** 2.4
      pixels[at + 1] = 34 + 190 * level ** 1.2
      pixels[at + 2] = 90 + 165 * level ** 0.6
      pixels[at + 3] = 255
    })

    ctx.imageSmoothingEnabled = false
    ctx.drawImage(image, 0, 0, size, size)
  }

  return (matrix: Matrix, x: number, { key, ratio, shown = 1 }: { key: number, ratio: number, shown?: number }) => {
    const image = layer(key, ratio, paint(matrix))

    if (shown) pen.ctx.drawImage(image, 0, 0, image.width * shown, image.height, x, y, size * shown, size)
  }
}

/** 下面三塊：直接算的、整理過的、真正的 */
function createTiles(pen: ReadoutPen) {
  const [left, behind, front, right] = [createTile(pen), createTile(pen), createTile(pen), createTile(pen)]
  const { y, size, pitch } = TILE

  return ({ sample, cleaned, truth, steps }: SpectrumModel, ratio: number, wipe: number, labels: Labels) => {
    const edge = pitch + size * wipe

    left(sample, 0, { key: steps, ratio })
    behind(sample, pitch, { key: steps, ratio })
    front(cleaned, pitch, { key: steps, ratio, shown: wipe })
    if (wipe < 1) pen.line([edge, y], [edge, y + size], TONE.yellow, 2)
    right(truth, pitch * 2, { key: 0, ratio })
    pen.note(labels.sample, 3, 170)
    pen.note(wipe < 1 ? labels.cleaning : labels.cleaned, pitch + 3, 170, { color: TONE.yellow })
    pen.note(labels.truth, pitch * 2 + 3, 170)
  }
}

function drawCount(pen: ReadoutPen, count: number, { factors, noise }: Labels) {
  pen.rect(252, 161, 82, 72, '#06070f')
  pen.text(String(count), 293, 197, { size: 28, color: TONE.yellow, align: 'center', weight: 800 })
  if (factors) pen.text(factors, 293, 211, { size: 8.6, align: 'center', weight: 600 })
  if (noise) {
    pen.text(`${Math.round(100 - count / ASSETS * 100)}% ${noise}`, 293, 224, { size: 8, color: TONE.dim, align: 'center' })
  }
}

export default defineSketch<NoiseSpectrumParams>(({ ctx, env, initial, params }) => {
  let time = 0
  let wipe = 0
  const { seed = 11, groups = 4 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createSpectrum(createRandom(seed), groups)
  const drawTiles = createTiles(pen)
  let { steps } = model

  return {
    design: READOUT,
    frame: ({ ratio, still }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      time += step
      advance(step)
      if (model.steps !== steps) wipe = 0
      steps = model.steps
      wipe = still ? 1 : Math.min(1, wipe + step * WIPE)
      drawBars(pen, model)
      drawValues(pen, model, time)
      pen.note(labels.spectrum, 4, 11)
      pen.note(labels.band, toX(model.high) - 8, 23, { color: TONE.cyan, align: 'right' })
      pen.note(labels.market, 332, 18, { color: TONE.yellow, align: 'right' })
      drawTiles(model, ratio, wipe, labels)
      drawCount(pen, model.count, labels)
    },
  }
})
