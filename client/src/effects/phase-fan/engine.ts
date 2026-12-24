import { mix, wave } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { PhaseFanParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const FRAME = { x: 8, y: 6 }
const LABEL = '#dfe6f2'
const DOTS = ['#fff', '#9d95f8', '#56e4ea', '#7ea2ff']
/** 直條之間的距離與寬度 */
const STRIPE = { pitch: 5, width: 2.6 }
/** 扇形的五條邊線：離中線的比例與顏色 */
const EDGES = [[-1, '#6f86d8'], [-0.48, LABEL], [0, '#f3ec4b'], [0.48, LABEL], [1, '#6f86d8']] as const

const opening = (u: number): number => u ** 1.12

export default defineSketch<PhaseFanParams>(({ ctx, env, params }) => {
  let time = 0
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 12.5, color: '#8792a6', glow: [[0.3, 'a0'], [0.6, '30']],
  })

  /** 一條直條：上下邊緣偏藍，中間偏黃；hot 越大越亮 */
  const stripe = (middle: number, half: number, hot: number) => {
    const gradient = ctx.createLinearGradient(0, middle - half, 0, middle + half)
    const shoulder = `rgba(150,140,110,${0.18 + hot * 0.5})`

    gradient.addColorStop(0, 'rgba(70,96,200,.55)')
    gradient.addColorStop(0.35, shoulder)
    gradient.addColorStop(0.5, `rgba(225,205,70,${0.3 + hot * 0.6})`)
    gradient.addColorStop(0.65, shoulder)
    gradient.addColorStop(1, 'rgba(70,96,200,.55)')

    return gradient
  }

  const draw = ({ width, height }: StageView) => {
    const { spread = 1, labels = ['', '', '', ''], corners } = params()
    const middle = height / 2 + 1
    const reach = (height / 2 - 21) * spread
    const [x0, x1] = [FRAME.x * 2, width - 18]
    const stripes = Math.round((x1 - x0) / STRIPE.pitch)
    const rows = (height - 12.4) / 8

    ctx.strokeStyle = '#1d2636'
    ctx.lineWidth = 1.8
    ctx.strokeRect(FRAME.x, FRAME.y, width - FRAME.x * 2, height - FRAME.y * 2)
    for (let i = 1; i < 8; i++) {
      pen.line([FRAME.x, 6 + i * rows], [width - FRAME.x, 6 + i * rows], 'rgba(90,110,150,.10)')
    }

    for (let i = 0; i <= stripes; i++) {
      const u = i / stripes
      const half = reach * opening(u)
      const hot = Math.exp(-(((u - 0.72 - 0.04 * Math.sin(time)) / 0.13) ** 2))

      ctx.fillStyle = stripe(middle, half, hot)
      ctx.fillRect(mix(x0, x1, u), middle - half, STRIPE.width, half * 2)
    }

    for (const [side, color] of EDGES) {
      pen.poly(Array.from({ length: 31 }, (_, i): Point => [
        mix(x0, x1, i / 30), middle + side * reach * opening(i / 30),
      ]), color, 1.8)
    }

    labels.forEach((label, i) => {
      const u = (0.12 + i * 0.13 + time * 0.012 * (i + 1)) % 0.8 + 0.06
      const x = mix(x0, x1, u)
      const y = middle + reach * 80 / 104 * u * wave(time * 0.3 + i * 2, i)

      pen.disc(x, y, 4, DOTS[i % DOTS.length])
      if (label) pen.text(label, x + 1, y - 9, { size: 11, color: LABEL, align: 'center', weight: 800 })
    })

    if (!corners) return

    pen.text(corners[0], x0, 23)
    pen.text(corners[1], x0, height - 13)
    pen.text(corners[2], width - 14, height - 13, { align: 'right' })
  }

  return {
    designWidth: chartWidth(480),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
