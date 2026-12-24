import { TAU } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import type { HexRadarParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const CORNERS = 6
const GOLD = '#ffb800'
/** 設計稿的大小：外框半徑 66，四周留給文字 */
const RADIUS = 66
const SIZE = { width: 230, height: 186 }
const GRID = [66, 44, 22]
/** 外圈資料的平均半徑 */
const FULL = 58

/** 六個名稱各自的位置與對齊方式 */
const LABELS = [
  [0, -76, 'center'], [72, -36, 'left'], [72, 48, 'left'],
  [0, 90, 'center'], [-70, 48, 'right'], [-70, -36, 'right'],
] as const

export default defineSketch<HexRadarParams>(({ ctx, env, params }) => {
  let time = 0
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 9.5, color: '#9fb2ae', glow: [[0.3, '99'], [0.6, '2c']],
  })

  const hexagon = (
    radius: (corner: number) => number,
    { color, fill, dash }: { color: string, fill?: string, dash?: number[] },
  ) => {
    ctx.beginPath()

    for (let i = 0; i < CORNERS; i++) {
      const angle = i / CORNERS * TAU - Math.PI / 2

      ctx.lineTo(radius(i) * Math.cos(angle), radius(i) * Math.sin(angle))
    }

    ctx.closePath()
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }

    ctx.strokeStyle = color
    ctx.lineWidth = 1.4
    if (dash) ctx.setLineDash(dash)
    ctx.stroke()
    ctx.setLineDash([])
  }

  const draw = ({ width, height }: StageView) => {
    const { values = [], labels = [], sway = 1 } = params()
    const length = (corner: number) => values[corner] ?? 1
    const swing = (corner: number, size: number, pace: number, shift: number) =>
      sway * size * Math.sin(time * pace + corner * shift)
    const hand: Point = [(RADIUS + 2) * Math.cos(time * 1.6), (RADIUS + 2) * Math.sin(time * 1.6)]

    ctx.save()
    ctx.translate(width / 2, height / 2 + (labels.length ? -4 : 0))
    for (const radius of GRID) hexagon(() => radius, { color: '#17302f' })
    hexagon((i) => (FULL + swing(i, 5, 1.3, 2)) * length(i), { color: GOLD, fill: 'rgba(200,146,10,.42)' })
    hexagon((i) => (FULL - 4 + swing(i, 6, 0.9, 1.3)) * length(i), { color: '#e7bd4a' })
    hexagon((i) => 20 + swing(i, 3, 2, 1), { color: '#a88428', dash: [2, 2] })
    pen.line([0, 0], hand, 'rgba(255,215,90,.5)')
    labels.forEach((label, i) => {
      const [x, y, align] = LABELS[i % CORNERS]

      pen.text(label, x, y, { align })
    })
    ctx.restore()
  }

  return {
    designWidth: (width, height) => Math.max(SIZE.width, height ? SIZE.height * width / height : 0),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
