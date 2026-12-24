import { clamp, mix, TAU } from '../core/math'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { ContourCloudParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const PLOT = { left: 40, right: 14, top: 46, bottom: 48 }
const GRID = 'rgba(120,135,165,.05)'
/** 由內到外五圈等高線的顏色 */
const CONTOURS = [
  'rgba(140,240,200,.55)', 'rgba(150,205,225,.5)', 'rgba(140,140,235,.45)',
  'rgba(120,105,215,.36)', 'rgba(100,85,190,.26)',
]
const STEPS = 40

/** along 是沿著對角線的位置，off 是離對角線多遠；負的在線的左下方 */
interface Speck {
  along: number
  off: number
}

interface Ring extends Speck {
  phase: number
  radius: number
}

const createSpecks = (random: Random, count: number): Speck[] =>
  Array.from({ length: count }, () => ({
    along: clamp(0.5 + random.gauss() * 0.19, 0.07, 0.93),
    off: random.gauss() * 0.038 - 0.011,
  }))

const createRings = (random: Random, count: number): Ring[] =>
  Array.from({ length: count }, () => ({
    along: clamp(0.52 + random.gauss() * 0.13, 0.25, 0.78),
    off: random.gauss() * 0.035 - 0.008,
    phase: random.next() * TAU,
    radius: random.range(7, 12),
  }))

/** 第 level 圈等高線：沿對角線兩側各走一趟，寬度用幾個正弦擾動 */
function contour(level: number, time: number, place: (x: number, y: number) => Point): Point[] {
  const upper: Point[] = []
  const lower: Point[] = []
  const spread = 0.28 + level * 0.055

  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS
    const s = 0.5 + (u - 0.5) * 2 * spread
    const body = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 4))
    const ripple = 1 + 0.28 * Math.sin(s * 13 + level * 0.5 + time * 0.25) + 0.16 * Math.sin(s * 27)
    const half = level * 0.0165 * body * ripple

    upper.push(place(s + half, 1 - s + half))
    lower.push(place(s - half, 1 - s - half))
  }

  return [...upper, ...lower.reverse()]
}

export default defineSketch<ContourCloudParams>(({ ctx, env, initial }) => {
  const { seed = 7, points = 420, rings: ringCount = 8, text } = initial
  const pen = createTerminalPen(ctx, env.fonts)
  const random = createRandom(seed)
  const specks = createSpecks(random, points)
  const rings = createRings(random, ringCount)
  let time = 0

  const drawRings = (place: (x: number, y: number) => Point): Point => {
    let best: { off: number, at: Point } = { off: Infinity, at: [0, 0] }

    for (const { along, off, phase, radius } of rings) {
      const now = off + Math.sin(time * 0.6 + phase) * 0.008
      const s = along + Math.cos(time * 0.35 + phase) * 0.012
      const at = place(s + now / 2, 1 - s + now / 2)

      pen.ring(at[0], at[1], radius + Math.sin(time * 3 + phase) * 1.2, now < 0 ? INK.green : '#f2f5fa', 2)
      pen.disc(at[0], at[1], 2.6, '#fff')
      if (now < best.off) best = { off: now, at }
    }

    return best.at
  }

  const draw = ({ width, height }: StageView) => {
    const [x0, x1, y0, y1] = [PLOT.left, width - PLOT.right, PLOT.top, height - PLOT.bottom]
    const toX = (value: number) => mix(x0, x1, value)
    const toY = (value: number) => mix(y1, y0, value)
    const place = (x: number, y: number): Point => [toX(x), toY(y)]

    for (let i = 1; i < 10; i++) {
      pen.line([toX(i / 10), y0], [toX(i / 10), y1], GRID)
      pen.line([x0, toY(i / 10)], [x1, toY(i / 10)], GRID)
    }

    ctx.lineJoin = 'round'
    for (let level = CONTOURS.length; level > 0; level--) {
      ctx.beginPath()
      pen.curve(contour(level, time, place))
      ctx.closePath()
      ctx.strokeStyle = CONTOURS[level - 1]
      ctx.lineWidth = 1.3
      ctx.stroke()
    }

    for (const { along, off } of specks) {
      ctx.fillStyle = off < 0 ? 'rgba(91,234,157,.75)' : 'rgba(190,180,235,.45)'
      ctx.fillRect(toX(along + off / 2) - 1, toY(1 - along + off / 2) - 1, 2, 2)
    }

    pen.line(place(0, 1), place(1, 0), '#f2e36a', 2.4)

    const best = drawRings(place)

    if (!text) return

    pen.text(text.best, best[0] - 18, best[1] + 4, { color: INK.green, align: 'right', weight: 800 })
    pen.text(text.line, toX(0.62) + 14, toY(0.44), { color: INK.yellow, weight: 800 })
    pen.text(text.y, x0 + 4, y0 - 6, { size: 10, color: INK.faint })
    text.ticks.forEach((label, i) => {
      pen.text(label, x0 - 6, toY(i / 2) + 4, { align: 'right' })
      pen.text(label, clamp(toX(i / 2), 0, x1 - 14), y1 + 16, { align: 'center' })
    })
    pen.text(text.x, x1, y1 + 32, { size: 10, color: INK.faint, align: 'right' })
  }

  return {
    designWidth: chartWidth(640),
    frame: (view, dt) => {
      time += dt
      draw(view)
    },
  }
})
