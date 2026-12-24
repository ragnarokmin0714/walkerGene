import { clamp, mix, wave } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { FollowRibbonParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const PLOT = { left: 12, right: 60, top: 34, bottom: 34 }
/** 每隔幾秒記錄一點，畫面上留幾點 */
const INTERVAL = 0.05
const KEPT = 240
/** 底下那排三角形每隔幾點一個 */
const MARK_EVERY = 7

export default defineSketch<FollowRibbonParams>(({ ctx, env, initial, params }) => {
  const { seed = 9 } = initial
  const pen = createTerminalPen(ctx, env.fonts)
  const random = createRandom(seed)
  const lead: number[] = []
  const follow: number[] = []
  let time = 0
  let clock = 0
  let due = 0

  const record = () => {
    const { lag = 1.8, lead: position } = params()
    const value = position?.(clock) ?? 0.5 + 0.44 * wave(clock * 0.55, seed) + random.gauss() * 0.008

    clock += INTERVAL
    lead.push(clamp(value, 0.03, 0.97))

    const delayed = lead[Math.max(0, lead.length - 1 - Math.round(lag / INTERVAL))]

    follow.push(mix(follow[follow.length - 1] ?? delayed, delayed, 0.45))
  }

  // 一開始就是滿的；多留一段給最長的延遲用
  for (let i = 0; i < KEPT * 2; i++) record()

  const fillGap = (a: readonly Point[], b: readonly Point[], above: boolean, color: string) => {
    ctx.fillStyle = color
    ctx.beginPath()

    for (let i = 0; i < a.length - 1; i++) {
      // 畫布的 y 往下增加，所以 a 比較小代表在上面
      if (above ? a[i][1] >= b[i][1] : a[i][1] <= b[i][1]) continue
      ctx.moveTo(a[i][0], a[i][1])
      ctx.lineTo(a[i + 1][0] + 0.6, a[i + 1][1])
      ctx.lineTo(b[i + 1][0] + 0.6, b[i + 1][1])
      ctx.lineTo(b[i][0], b[i][1])
    }

    ctx.fill()
  }

  const drawMarks = (values: readonly number[], toX: (i: number) => number, y: number) => {
    const shift = Math.floor(time * 20) % MARK_EVERY

    for (let i = 5; i < values.length; i += MARK_EVERY) {
      const change = values[i] - lead[Math.max(0, lead.length - KEPT + i - MARK_EVERY)]
      const x = toX(i - shift)
      const color = change > 0 ? '#b9f5e2' : INK.redDark

      if (x >= PLOT.left) pen.triangle(x, y, 4.4, Math.abs(change) < 0.006 ? '#6a7385' : color)
    }
  }

  const draw = ({ width, height }: StageView) => {
    const { text } = params()
    const [x0, x1] = [PLOT.left, text ? width - PLOT.right : width - PLOT.left]
    const [y0, y1] = [PLOT.top, height - PLOT.bottom]
    const toX = (i: number) => mix(x0, x1, i / (KEPT - 1))
    const toY = (value: number) => mix(y1, y0, (value - 0.02) / 0.96)
    const shown = lead.slice(-KEPT)
    const a = shown.map((value, i): Point => [toX(i), toY(value)])
    const b = follow.slice(-KEPT).map((value, i): Point => [toX(i), toY(value)])

    fillGap(a, b, true, 'rgba(38,120,88,.62)')
    fillGap(a, b, false, 'rgba(130,28,48,.62)')
    pen.poly(b, 'rgba(222,190,210,.75)', 1.6)
    pen.poly(a, '#a8f0dc', 2.2)
    drawMarks(shown, toX, y1 + 12)
    if (!text) return

    for (const [value, label] of text.ticks) pen.text(label, width - 12, toY(value) + 4, { align: 'right' })
    pen.text(text.from, x0, height - 6, { size: 10.5 })
    pen.text(text.to, x1, height - 6, { size: 10.5, align: 'right' })
  }

  return {
    designWidth: chartWidth(640),
    frame: (view, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step
      for (due -= step; due < 0; due += INTERVAL) {
        record()
        lead.shift()
        follow.shift()
      }

      draw(view)
    },
  }
})
