import { clamp, mix } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { DepthWallsParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DESIGN = { width: 390, height: 112 }
/** 每一邊分成幾格 */
const LEVELS = 40
/** 上緣（中線從這裡開始）、圖形最高到哪裡、底線 */
const Y = { top: 0, peak: 6, base: 110 }
const SWEEP_SECONDS = 1.4
/** 掃描線從左半邊的哪裡出發（佔半寬的比例），走到正中央 */
const SWEEP_FROM = 88 / 195
/** 兩道牆的時候，每道牆加這麼高；牆變多就分攤 */
const WALL = 30
const SIDES = [
  { name: 'bid', sign: -1, color: '#f2b61e' },
  { name: 'ask', sign: 1, color: '#d92c55' },
] as const

export default defineSketch<DepthWallsParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 9, walls = 2 } = initial
  const random = createRandom(seed)
  /** 一道牆佔一段，段內的位置隨機，才不會全部擠在一起 */
  const scatter = () => Array.from({ length: walls }, (_, i) =>
    Math.floor((i + random.range(0.25, 0.9)) / walls * (LEVELS - 4)))
  const { bids = scatter(), asks = scatter() } = initial
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 9.5, color: '#6b827e', glow: [[0.3, '99'], [0.6, '2c']],
  })

  /** 由中央往外的階梯：每一格先往上，再往外 */
  const outline = ({ width, height }: StageView, sign: number, marks: readonly number[]): Point[] => {
    const middle = width / 2
    const pitch = (middle - 3) / LEVELS
    const k = height / DESIGN.height
    const points: Point[] = [[middle, (Y.base - 1) * k]]
    let volume = 0

    for (let i = 0; i < LEVELS; i++) {
      volume += 0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + sign))
      if (marks.includes(i)) volume += WALL / marks.length + 3 * Math.sin(time * 1.5 + i)

      const y = Math.max(Y.peak, Y.base - volume * 1.6) * k

      points.push([middle + sign * i * pitch, y], [middle + sign * (i + 1) * pitch, y])
    }

    return points
  }

  const drawSide = (view: StageView, { name, sign, color }: typeof SIDES[number]) => {
    const { format } = params()
    const marks = name === 'bid' ? bids : asks
    const k = view.height / DESIGN.height
    const points = outline(view, sign, marks)
    const gradient = ctx.createLinearGradient(0, Y.peak * k, 0, Y.base * k)

    gradient.addColorStop(0, `${color}88`)
    gradient.addColorStop(1, `${color}0c`)
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.lineTo(points[points.length - 1][0], Y.base * k)
    ctx.lineTo(view.width / 2, Y.base * k)
    ctx.fillStyle = gradient
    ctx.fill()
    pen.poly(points, color, 1.8)

    for (const at of marks) {
      const [x, y] = points[at * 2 + 1]

      ctx.fillStyle = '#081013'
      ctx.fillRect(x - 3.5, y - 3.5, 7, 7)
      ctx.strokeStyle = color
      ctx.strokeRect(x - 3.5, y - 3.5, 7, 7)
      if (!format) continue

      pen.text(format(name, at), clamp(x + (sign < 0 ? -10 : 8), 4, view.width - 2), y - 9, {
        color, align: sign > 0 && at > 28 ? 'right' : 'left',
      })
    }
  }

  return {
    designWidth: chartWidth(DESIGN.width),
    frame: (view, dt) => {
      const middle = view.width / 2
      const base = Y.base * view.height / DESIGN.height

      time += dt * (params().speed ?? 1)
      for (const side of SIDES) drawSide(view, side)
      pen.line([middle, Y.top], [middle, base], '#cdd9d6', 1.4)

      const sweep = mix(middle * SWEEP_FROM, middle, time / SWEEP_SECONDS % 1)

      pen.line([sweep, Y.top], [sweep, base], '#f52f57', 1.6)
    },
  }
})
