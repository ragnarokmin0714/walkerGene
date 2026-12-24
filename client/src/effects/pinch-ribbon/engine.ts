import { mix, wave } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { PinchRibbonParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DESIGN = { width: 254, height: 154 }
const SEGMENTS = 70
/** 帶子的一個週期分成 3 份，束緊的那一段從哪裡開始、多寬 */
const CYCLE = { length: 3, start: 2.2, width: 0.22, pace: 0.08 }
/** 帶子的半寬：束緊時、平常、起伏多少；上緣和下緣的比例不同 */
const WIDTH = { tight: 5, loose: 34, sway: 9, above: 0.75, below: 0.9 }
const MIDDLE = 70
const RIGHT = 14

export default defineSketch<PinchRibbonParams>(({ ctx, env, params }) => {
  let time = 0
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 10, color: '#515d72', glow: [[0.3, 'a0'], [0.6, '30']],
  })

  const isTight = (at: number): boolean => {
    const { pinches = 1 } = params()

    if (!pinches) return false

    const phase = (at * CYCLE.length + time * CYCLE.pace) % (CYCLE.length / pinches)
    const start = CYCLE.start / pinches

    return phase > start && phase < start + CYCLE.width
  }

  const draw = ({ width, height }: StageView) => {
    const { sway = 1 } = params()
    const k = height / DESIGN.height
    const [x0, x1] = [10, width - RIGHT]
    const upper: Point[] = []
    const lower: Point[] = []

    for (let i = 0; i <= SEGMENTS; i++) {
      const at = i / SEGMENTS
      const x = mix(x0, x1, at)
      const size = isTight(at) ? WIDTH.tight : WIDTH.loose + WIDTH.sway * sway * wave(at * 4 + time * 0.25, 1)

      upper.push([x, (MIDDLE - size * WIDTH.above) * k])
      lower.push([x, (MIDDLE + size * WIDTH.below) * k])
    }

    ctx.beginPath()
    for (const [x, y] of [...upper, ...[...lower].reverse()]) ctx.lineTo(x, y)
    ctx.fillStyle = 'rgba(56,72,130,.62)'
    ctx.fill()

    for (let i = 0; i < 9; i++) pen.line([x0, (16 + i * 14) * k], [x1, (16 + i * 14) * k], 'rgba(120,140,200,.10)')
    pen.poly(upper, '#e0386a', 2)
    pen.poly(lower, '#d5def0', 2)
    pen.line([x1 + 4, 6 * k], [x1 + 4, 148 * k], '#66728a', 2)
    pen.glow(x1 + 4, MIDDLE * k, 9, '#56e4ea')
  }

  return {
    designWidth: chartWidth(DESIGN.width),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
