import { createDeskPen, WARM } from '../core/desk'
import { clamp, ease, wave } from '../core/math'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import type { ArcGaugeParams } from './types'

const WIDTH = READOUT[0]
const ARC = { x: WIDTH / 2, y: 126, radius: 92, depth: 15 }
const TICKS = 96
const ROWS = { top: 150, pitch: 22, most: 4 }
const TEAL = '#5df0d0'
const PINK = '#ff7fa8'
const FOLLOW = 0.4

/** 半圓形的錶：刻度分成兩種顏色，中間寫左邊那一段占多少 */
export default defineSketch<ArcGaugeParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const phase = createRandom(initial.seed ?? 2).range(0, 50)
  let time = 0
  let shown = 0

  const drawArc = (share: number) => {
    for (let i = 0; i < TICKS; i++) {
      const k = (i + 0.5) / TICKS
      const angle = Math.PI * (1 + k)
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      const isLong = i % 6 === 3
      const out = ARC.radius + (isLong ? 6 : 0)
      const inner = ARC.radius - ARC.depth
      /** 光沿著刻度跑過去，一格一格亮起來 */
      const light = 0.72 + 0.28 * Math.max(0, Math.cos((k - time * 0.18) * Math.PI * 4))

      ctx.globalAlpha = light
      pen.line([ARC.x + cos * inner, ARC.y + sin * inner], [ARC.x + cos * out, ARC.y + sin * out], k < share ? TEAL : PINK, 1.9)
      ctx.globalAlpha = 1
    }

    const tip = Math.PI * (1 + share)

    pen.glow(ARC.x + Math.cos(tip) * ARC.radius, ARC.y + Math.sin(tip) * ARC.radius, 15, '#ffffff', 0.85)
  }

  return {
    design: READOUT,
    settle: 3,
    frame: ({ still }, dt) => {
      const { speed = 1, value, label, sides, rows = [] } = params()

      time += dt * speed

      const target = clamp(value ?? 0.5 + 0.22 * wave(time * 0.35, phase))

      shown = still ? target : ease(shown, target, dt, FOLLOW)
      drawArc(shown)
      pen.text(`${(shown * 100).toFixed(1)}%`, ARC.x, ARC.y - 14, { size: 30, align: 'center', weight: 800, color: '#ffffff' })
      if (label) pen.text(label, ARC.x, ARC.y + 6, { size: 9.6, align: 'center', color: WARM.dim })

      if (sides) {
        pen.text(sides[0], ARC.x - ARC.radius - 10, ARC.y, { color: TEAL, align: 'right' })
        pen.text(sides[1], ARC.x + ARC.radius + 10, ARC.y, { color: PINK })
      }

      rows.slice(0, ROWS.most).forEach(([name, content], i) => {
        const y = ROWS.top + i * ROWS.pitch

        pen.line([20, y - 4], [WIDTH - 20, y - 4], 'rgba(255,255,255,.12)', 1)
        pen.text(name, 20, y + 11, { size: 10.4, color: WARM.dim })
        pen.text(content, WIDTH - 20, y + 11, { size: 10.4, align: 'right', weight: 800 })
      })
    },
  }
})
