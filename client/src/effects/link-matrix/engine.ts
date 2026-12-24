import { clamp, mix } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { LinkMatrixParams } from './types'
import type { StageView } from '../core/stage'

const DESIGN_WIDTH = 362
const HOLD_SECONDS = 1.1
/** 左邊和上面留給名稱 */
const LABELS = { left: 41, top: 18 }
const GAP = 1.5
const NAME_COLOR = '#b9c8c5'

/** 越像越亮：金色、暗金、褐色，不像的是暗紅 */
function cellColor(value: number): string {
  if (value > 0.92) return '#fdb400'

  if (value > 0.8) {
    const k = (value - 0.8) / 0.12

    return `rgb(${Math.round(mix(125, 200, k))},${Math.round(mix(96, 145, k))},8)`
  }

  return value > 0.6 ? '#4a3a06' : '#8c1836'
}

/** 每一項有自己的傾向，傾向越接近就越像；對角線是自己和自己，一定是 1 */
function createValues(seed: number, size: number): number[][] {
  const random = createRandom(seed)
  const leanings = Array.from({ length: size }, () => random.next())
  const values = Array.from({ length: size }, () => Array<number>(size).fill(1))

  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const value = clamp(0.98 - Math.abs(leanings[i] - leanings[j]) * 0.65 - random.next() * 0.08, 0.05, 0.99)

      values[i][j] = value
      values[j][i] = value
    }
  }

  return values
}

export default defineSketch<LinkMatrixParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 9, size = 6, values = createValues(seed, size) } = initial
  const { names = values.map((_, i) => String.fromCodePoint(65 + i)) } = initial
  const pairs = values.flatMap((row, i) => row.flatMap((_, j) => j > i ? [[i, j]] : []))
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 10.5, color: NAME_COLOR, glow: [[0.3, '99'], [0.6, '2c']],
  })

  const draw = ({ width, height }: StageView) => {
    const pitchX = (width - LABELS.left) / values.length
    const pitchY = (height - LABELS.top) / values.length
    const [cellWidth, cellHeight] = [pitchX - GAP, pitchY - GAP]
    const [first, second] = pairs[Math.floor(time / HOLD_SECONDS) % pairs.length]

    values.forEach((row, i) => {
      pen.text(names[i], LABELS.left + (i + 0.5) * pitchX - GAP / 2, 11, { align: 'center' })
      pen.text(names[i], 0, LABELS.top + (i + 0.5) * pitchY + 4.25)

      row.forEach((value, j) => {
        const [x, y] = [LABELS.left + j * pitchX, LABELS.top + i * pitchY]
        const isLit = (i === first && j === second) || (i === second && j === first)

        pen.box([x, y, cellWidth, cellHeight], { stroke: isLit ? '#fff' : undefined, fill: cellColor(value) })
        if (isLit) {
          pen.box([x + 0.5, y + 0.5, cellWidth - 1, cellHeight - 1], { stroke: '#fff', fill: 'rgba(255,255,255,.35)' })
        }
        pen.text(value.toFixed(2), x + cellWidth / 2, y + cellHeight / 2 + 4, {
          size: 11.5, color: value > 0.87 ? '#3a2a00' : '#fff', align: 'center', weight: 800,
        })
      })
    })
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
