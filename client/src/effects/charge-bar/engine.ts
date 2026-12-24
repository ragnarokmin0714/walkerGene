import { clamp, ease } from '../core/math'
import { defineSketch } from '../core/sketch'
import { createTerminalPen, INK } from '../core/terminal'
import type { Charge, ChargeBarParams } from './types'
import type { StageView } from '../core/stage'

const DESIGN_WIDTH = 420
const THICKNESS = 7
/** 亮帶：前面拖得長、後面收得快；每一條錯開一點出發 */
const SWEEP = { before: 34, after: 14, pace: 0.75, rest: 1.25, stagger: 0.23 }
const START = 0.1

export default defineSketch<ChargeBarParams>(({ ctx, env, params }) => {
  let time = 0
  const shown: number[] = []
  const pen = createTerminalPen(ctx, env.fonts)

  const drawBar = ({ value, color, mark }: Charge, i: number, width: number, middle: number) => {
    const top = middle - THICKNESS / 2
    const x = value * width
    const at = ((time * SWEEP.pace + i * SWEEP.stagger) % SWEEP.rest) * x
    const fill = ctx.createLinearGradient(0, 0, x || 1, 0)
    const sweep = ctx.createLinearGradient(at - SWEEP.before, 0, at + SWEEP.after, 0)

    ctx.fillStyle = '#2b303c'
    ctx.fillRect(0, top, width, THICKNESS)
    fill.addColorStop(0, `${color}aa`)
    fill.addColorStop(1, color)
    ctx.fillStyle = fill
    ctx.fillRect(0, top, x, THICKNESS)

    sweep.addColorStop(0, 'rgba(255,255,255,0)')
    sweep.addColorStop(0.75, 'rgba(255,255,255,.9)')
    sweep.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, x, THICKNESS)
    ctx.clip()
    ctx.fillStyle = sweep
    ctx.fillRect(at - SWEEP.before, top - 0.5, SWEEP.before + SWEEP.after, THICKNESS + 1)
    ctx.restore()

    if (mark !== undefined) pen.line([mark * width, middle - 10], [mark * width, middle + 10], INK.orange, 2)
    pen.glow(x, middle, 7 + 9 * Math.max(0, Math.sin(time * 5.2)), color, 0.95)
  }

  const draw = ({ width, height, still }: StageView, dt: number) => {
    const { bars } = params()
    const row = height / bars.length

    bars.forEach((bar, i) => {
      const target = clamp(bar.value, 0.02, 0.98)

      shown[i] = still ? target : ease(shown[i] ?? START, target, dt, 0.3)
      drawBar({ ...bar, value: shown[i] }, i, width, (i + 0.5) * row - 1)
    })
  }

  return {
    designWidth: (width) => Math.min(width, DESIGN_WIDTH),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view, dt)
    },
  }
})
