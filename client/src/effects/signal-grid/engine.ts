import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { SignalGridParams } from './types'
import type { StageView } from '../core/stage'

const STEP_SECONDS = 0.39
const DESIGN_WIDTH = 416
/** 格子四周的留白；有名稱時左邊多留一塊 */
const INSET = { top: 7, right: 14.2, bottom: 28.6, left: 8, labels: 66 }
const GAP = { x: 2, y: 4.4 }

interface Cell {
  level: number
  /** 決定顏色：大多是灰的，少數黃，極少數粉紅 */
  kind: number
}

const cellColor = ({ level, kind }: Cell): string => {
  if (kind > 0.97) return `rgba(224,90,120,${0.4 + level * 0.5})`
  if (kind > 0.62) return `rgba(238,212,112,${0.35 + level * 0.65})`

  return `rgba(150,158,178,${0.16 + level * 0.5})`
}

export default defineSketch<SignalGridParams>(({ ctx, env, initial, params }) => {
  let wait = 0
  const { seed = 9, rows = 6, columns = 23 } = initial
  const random = createRandom(seed)
  const createCell = (): Cell => ({ level: random.next(), kind: random.next() })
  const grid = Array.from({ length: rows }, () => Array.from({ length: columns }, createCell))
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 12.5, color: '#8792a6', glow: [[0.3, 'a0'], [0.6, '30']],
  })

  const advance = () => {
    for (const row of grid) {
      row.shift()
      row.push(createCell())
    }
  }

  const draw = ({ width, height }: StageView) => {
    const { labels = [], range } = params()
    const left = labels.length ? INSET.labels : INSET.left
    const pitchX = (width - INSET.right - left) / columns
    const pitchY = (height - INSET.top - INSET.bottom) / rows
    const edge = width - INSET.right + 1.2

    grid.forEach((row, r) => {
      const y = INSET.top + r * pitchY

      if (labels[r]) pen.text(labels[r], INSET.left, y + 15, { color: '#515d72' })
      row.forEach((cell, i) => {
        ctx.fillStyle = cellColor(cell)
        ctx.fillRect(left + i * pitchX, y, pitchX - GAP.x, pitchY - GAP.y)
      })
    })
    pen.line([edge, 4], [edge, height - 28], '#f3ec4b', 2.4)
    if (!range) return

    pen.text(range[0], left, height - 10)
    pen.text(range[1], edge, height - 10, { align: 'right' })
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      for (wait -= dt * (params().speed ?? 1); wait < 0; wait += STEP_SECONDS) advance()
      draw(view)
    },
  }
})
