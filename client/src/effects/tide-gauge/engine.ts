import { clamp, mix, wave } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { TideGaugeParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const HISTORY = 260
const STEP_SECONDS = 0.06
const DESIGN = { width: 640, height: 218 }
/** 走勢的範圍與慣性：往 center 靠、每步的亂度、平均線跟上的速度 */
const DRIFT = { start: 0.35, center: 0.62, pull: 0.006, noise: 0.016, follow: 0.12 }
/** 潮水的零線、上下界與放大倍率 */
const TIDE = { zero: 144, top: 94, bottom: 196, gain: 1100 }
const YELLOW = '#f3ec4b'
const FAINT = '#515d72'
const AXIS = '#dfe6f2'

/** 走勢、平均線與兩者的差，各留最近 260 步 */
function createSeries(seed: number) {
  const random = createRandom(seed)
  const values: number[] = []
  const averages: number[] = []
  const gaps: number[] = []
  let value = DRIFT.start

  const step = () => {
    value = clamp(value + random.gauss() * DRIFT.noise + (DRIFT.center - value) * DRIFT.pull + 0.0008, 0.1, 0.93)
    values.push(value)

    const before = averages.at(-1) ?? value
    const average = before + (value - before) * DRIFT.follow

    averages.push(average)
    gaps.push(value - average + wave(values.length * 0.05, 2) * 0.018)
    if (values.length > HISTORY) for (const list of [values, averages, gaps]) list.shift()
  }

  for (let i = 0; i < HISTORY; i++) step()

  return { values, averages, gaps, step }
}

export default defineSketch<TideGaugeParams>(({ ctx, env, initial, params }) => {
  let wait = 0
  const series = createSeries(initial.seed ?? 9)
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 10.5, color: FAINT, glow: [[0.3, 'a0'], [0.6, '30']],
  })

  const draw = ({ width, height }: StageView) => {
    const { gain = 1, text } = params()
    const k = height / DESIGN.height
    const [x0, x1] = [6, width - 6]
    const toX = (i: number) => mix(x0, x1, i / (HISTORY - 1))
    const low = Math.min(...series.values) - 0.04
    const high = Math.max(...series.values) + 0.04
    const toY = (value: number) => mix(82, 6, (value - low) / (high - low)) * k
    const trace = (list: readonly number[], jitter = 0) =>
      list.map((value, i): Point => [toX(i), toY(value + jitter * Math.sin(i * 1.9))])
    const zero = TIDE.zero * k
    const tide = (gap: number) =>
      clamp(TIDE.zero - gap * TIDE.gain * gain, TIDE.top, TIDE.bottom) * k

    for (let i = 0; i < 9; i++) {
      pen.line([x0, (8 + i * 9.5) * k], [x1, (8 + i * 9.5) * k], 'rgba(110,140,190,.26)')
    }

    pen.poly(trace(series.values, 0.012), '#c9d2e2', 1.6)
    pen.poly(trace(series.values), '#fff', 1.8)
    pen.poly(trace(series.averages), YELLOW, 2)

    for (const [side, color] of [[1, 'rgba(74,205,122,.88)'], [-1, 'rgba(200,30,74,.85)']] as const) {
      ctx.beginPath()
      ctx.moveTo(x0, zero)
      series.gaps.forEach((gap, i) => ctx.lineTo(toX(i), tide(gap * side > 0 ? gap : 0)))
      ctx.lineTo(x1, zero)
      ctx.fillStyle = color
      ctx.fill()
    }

    for (const offset of [-14, -7, 0, 7, 14]) {
      const y = (TIDE.zero + offset) * k

      if (offset) pen.line([x0, y], [x1, y], 'rgba(200,214,235,.32)', 1, [3, 4])
      else pen.line([x0, y], [x1, y], AXIS)
    }

    if (text) {
      pen.text(text.above, 30, 104 * k, { color: '#fff', weight: 800 })
      pen.text(text.below, 30, 194 * k, { color: '#ff6f8b', weight: 800 })
      ctx.fillStyle = 'rgba(6,14,24,.72)'
      ctx.fillRect(x1 - 142, 118 * k, 140, 14)
      pen.text(text.zones, x1 - 6, 128 * k, { size: 10, color: '#fff', align: 'right', weight: 800 })
      pen.text(text.range[0], x0, 213 * k, { size: 10 })
      pen.text(text.range[1], x1, 213 * k, { size: 10, align: 'right' })
    }

    pen.line([x1 + 1, 2], [x1 + 1, 198 * k], AXIS, 2.4)
  }

  return {
    designWidth: chartWidth(DESIGN.width),
    frame: (view, dt) => {
      for (wait -= dt * (params().speed ?? 1); wait < 0; wait += STEP_SECONDS) series.step()
      draw(view)
    },
  }
})
