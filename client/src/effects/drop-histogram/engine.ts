import { clamp, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import { createState } from './state'
import type { DropHistogramParams } from './types'
import type { StageView } from '../core/stage'

const PLOT = { left: 12, right: 14, top: 34, bottom: 36 }
const FALL_SECONDS = 0.42
const TICKS = 5

const signed = (value: number): string =>
  `${value < 0 ? '-' : ''}$${Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 0 })}`

export default defineSketch<DropHistogramParams>(({ ctx, env, initial, params }) => {
  const pen = createTerminalPen(ctx, env.fonts)
  const state = createState(initial, createRandom(initial.seed ?? 9))
  const { low, high, split, splitBin, heights, flash, drops } = state
  const bins = heights.length

  const draw = ({ width, height }: StageView, dt: number) => {
    const { text = {}, format = signed } = params()
    const [x0, x1, y0, y1] = [PLOT.left, width - PLOT.right, PLOT.top, height - PLOT.bottom]
    const binWidth = (x1 - x0) / bins
    const scale = (y1 - y0 - 8) / Math.max(1.5, ...heights)
    const toX = (value: number) => mix(x0, x1, (value - low) / (high - low))

    if (text.title) pen.text(text.title, 10, 18, { size: 12, color: INK.text, weight: 800 })
    if (text.note && width > 520) pen.text(text.note, width - 10, 18, { size: 12, align: 'right' })

    heights.forEach((count, i) => {
      const tall = count * scale

      if (tall < 0.4) return

      ctx.fillStyle = i < splitBin ? INK.redDark : INK.greenDark
      ctx.fillRect(x0 + i * binWidth + 1, y1 - tall, binWidth - 2, tall)
      if (!flash[i]) return
      ctx.fillStyle = `rgba(255,255,255,${flash[i] * 0.75})`
      ctx.fillRect(x0 + i * binWidth + 1, y1 - tall, binWidth - 2, tall)
    })

    pen.line([toX(split), y0 - 6], [toX(split), y1], '#cfd6e2', 1.5)

    for (const [value, color, name] of [
      [state.averages.low, INK.red, text.low], [state.averages.high, INK.green, text.high],
    ] as const) {
      const x = toX(value)
      const label = [name, format(value)].filter(Boolean).join(' ')

      pen.line([x, y0 - 4], [x, y1], color, 1.5, [4, 4])
      ctx.font = `800 11px ${env.fonts.mono}`

      const labelWidth = ctx.measureText(label).width

      ctx.fillStyle = 'rgba(8,12,22,.72)'
      ctx.fillRect(x + 3, y0 - 5, labelWidth + 6, 14)
      pen.text(label, x + 6, y0 + 6, { color, weight: 800 })
    }

    for (let i = drops.length - 1; i >= 0; i--) {
      const drop = drops[i]

      drop.progress += dt / FALL_SECONDS

      const x = x0 + (drop.bin + 0.5) * binWidth
      const y = mix(y0 - 30, y1 - heights[drop.bin] * scale, Math.min(1, drop.progress) ** 2)

      pen.glow(x, y, 11, drop.bin < splitBin ? INK.red : INK.green)
      pen.disc(x, y, 2.4, '#fff')
      if (drop.progress < 1) continue
      flash[drop.bin] = 1
      drops.splice(i, 1)
    }

    pen.triangle(x0 + (state.last() + 0.5) * binWidth, y1 + 7, 5, state.last() < splitBin ? INK.red : INK.green)

    for (let i = 0; i <= TICKS; i++) {
      const value = mix(low, high, i / TICKS)

      pen.text(format(value), clamp(toX(value), 16, width - 18), y1 + 20, { align: 'center' })
    }

    if (text.foot) pen.text(text.foot, 10, height - 4, { size: 10.5 })
  }

  return {
    designWidth: chartWidth(640),
    frame: (view, dt) => {
      state.advance(dt, params())
      draw(view, dt)
    },
  }
})
