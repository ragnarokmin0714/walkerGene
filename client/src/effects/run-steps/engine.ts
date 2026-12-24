import { ease, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { RunStepsParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DESIGN_WIDTH = 560
const STEP_SECONDS = 0.34
/** 右邊留給長條圖的寬度，和圖的上下留白 */
const SIDE = 108
const INSET = { left: 12, top: 36, bottom: 20 }
/** 連續幾次以上併成同一條 */
const LONGEST = 8
const [WON, LOST] = ['#7cf09a', '#ff3b34']

/** 每走完一段連勝或連敗就記一筆；[贏, 輸] 各自有幾段長度是 1、2、3⋯⋯ */
function countRuns(outcomes: readonly boolean[]): [number[], number[]] {
  const runs: [number[], number[]] = [Array(LONGEST).fill(0), Array(LONGEST).fill(0)]
  let start = 0

  outcomes.forEach((won, i) => {
    if (outcomes[i + 1] === won) return

    runs[won ? 0 : 1][Math.min(LONGEST, i + 1 - start) - 1]++
    start = i + 1
  })

  return runs
}

export default defineSketch<RunStepsParams>(({ ctx, env, initial, params }) => {
  let wait = STEP_SECONDS
  let heat = 0
  let range: { low: number, high: number } | null = null
  const { seed = 9, count = 120, chance = 0.5 } = initial
  const random = createRandom(seed)
  const simulated = Array.from({ length: count }, () => random.next() < chance)
  const pen = createTerminalPen(ctx, env.fonts)

  const step = () => {
    simulated.push(random.next() < (params().chance ?? 0.5))
    simulated.shift()
    heat = 1
  }

  const drawSteps = ({ width, height }: StageView, outcomes: readonly boolean[], dt: number) => {
    const levels = [0]

    for (const won of outcomes) levels.push(levels[levels.length - 1] + (won ? 1 : -1))

    const [low, high] = [Math.min(...levels), Math.max(...levels)]

    range = range
      ? { low: ease(range.low, low, dt, 0.3), high: ease(range.high, high, dt, 0.3) }
      : { low, high }

    const { low: bottom, high: top } = range
    const toPoint = (i: number, level: number): Point => [
      mix(INSET.left, width - SIDE, i / outcomes.length),
      mix(height - INSET.bottom, INSET.top, (level - bottom) / (top - bottom || 1)),
    ]

    for (const side of [true, false]) {
      ctx.beginPath()
      outcomes.forEach((won, i) => {
        if (won !== side) return

        ctx.moveTo(...toPoint(i, levels[i]))
        ctx.lineTo(...toPoint(i + 1, levels[i]))
        ctx.lineTo(...toPoint(i + 1, levels[i + 1]))
      })
      ctx.strokeStyle = side ? WON : LOST
      ctx.lineWidth = 2
      ctx.stroke()
    }

    const [x, y] = toPoint(outcomes.length, levels[outcomes.length])

    pen.glow(x, y, 13 + 12 * heat, outcomes[outcomes.length - 1] ? WON : '#ff5a34', 0.95)
    pen.disc(x, y, 4, '#ffb86a')
  }

  const drawRuns = ({ width, height }: StageView, outcomes: readonly boolean[]) => {
    const { title } = params()
    const runs = countRuns(outcomes)
    const most = Math.max(1, ...runs.flat())

    if (title) pen.text(title, width - 10, 42, { size: 10, align: 'right' })

    for (let k = 0; k < LONGEST; k++) {
      const y = 56 + k * (height - 70) / LONGEST

      pen.text(k < LONGEST - 1 ? String(k + 1) : `${LONGEST}+`, width - 76, y + 4, {
        size: 10, color: INK.faint, align: 'right',
      })
      runs.forEach((lengths, side) => {
        ctx.fillStyle = side ? INK.redDark : INK.greenDark
        ctx.fillRect(width - 70, y - 5 + side * 5, lengths[k] / most * 60, 4.4)
      })
    }
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      const { speed = 1, outcomes } = params()

      heat = Math.max(0, heat - dt * 1.5)
      if (!outcomes) for (wait -= dt * speed; wait < 0; wait += STEP_SECONDS) step()
      drawSteps(view, outcomes ?? simulated, dt)
      drawRuns(view, outcomes ?? simulated)
    },
  }
})
