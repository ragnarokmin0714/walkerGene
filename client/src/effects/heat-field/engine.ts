import { clamp, mix } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { HeatFieldParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

/** 線一輪走幾秒，走完停多久再重來 */
const TRAVEL = { seconds: 9, rest: 2 }
const PATH_POINTS = 34
const HANDLE = 8

interface Blob {
  x: number
  y: number
  power: number
}

/** 熱度換成顏色：低的是灰藍，超過門檻後由橘轉黃 */
const heatColor = (heat: number): string => {
  if (heat <= 0.34) return `rgba(70,96,120,${heat})`

  const channel = (low: number, high: number, k: number) => Math.round(mix(low, high, k))

  return `rgba(${channel(130, 255, heat)},${channel(92, 214, heat)},${channel(10, 90, heat - 0.6)},${clamp(heat + 0.15)})`
}

export default defineSketch<HeatFieldParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 5, grid: [columns, rows] = [44, 22], blobs: blobCount = 10 } = initial
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 10.5, color: '#6b827e', glow: [[0.3, '99'], [0.6, '2c']],
  })
  const random = createRandom(seed)
  const noise = Array.from({ length: columns * rows }, random.next)
  const blobs = Array.from({ length: blobCount }, (): Blob => ({
    x: random.range(2, columns - 2),
    y: random.range(2, rows - 2),
    power: random.range(0.7, 1.2),
  }))
  // 由左上往右下，邊走邊晃
  const sway = random.range(0, 6)
  const route = initial.path ?? Array.from({ length: PATH_POINTS }, (_, i): Point => {
    const progress = i / (PATH_POINTS - 1)

    return [progress * (columns - 1), rows * mix(0.14, 0.86, progress) + Math.sin(i * 0.55 + sway) * rows * 0.08]
  })

  const draw = ({ width, height }: StageView) => {
    const [cellWidth, cellHeight] = [width / columns, height / rows]
    // 每團熱源各有自己的呼吸節奏
    const beats = blobs.map(({ x, power }) => power * (0.75 + 0.25 * Math.sin(time * 2.4 + x)))

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const heat = blobs.reduce((total, blob, i) =>
          total + beats[i] * Math.exp(-((x - blob.x) ** 2 / 4.5 + (y - blob.y) ** 2 / 1.7)),
        noise[y * columns + x] * 0.25)

        ctx.fillStyle = heatColor(heat)
        ctx.fillRect(x * cellWidth + 0.5, y * cellHeight + 0.5, cellWidth - 1, cellHeight - 1)
      }
    }

    const progress = clamp(time % (TRAVEL.seconds + TRAVEL.rest) / TRAVEL.seconds)
    const shown = Math.max(2, Math.round(progress * (route.length - 1)) + 1)
    const points = route.slice(0, shown).map(([x, y]): Point => [x * cellWidth, y * cellHeight])
    const [x, y] = points[points.length - 1]

    pen.poly(points, '#eef4f2', 2)
    pen.line([x, 0], [x, height], '#8b7a4a')
    ctx.fillStyle = '#081013'
    ctx.fillRect(x - HANDLE / 2, y - HANDLE / 2, HANDLE, HANDLE)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1.8
    ctx.strokeRect(x - HANDLE / 2, y - HANDLE / 2, HANDLE, HANDLE)
  }

  return {
    designWidth: chartWidth(480),
    settle: 6,
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
