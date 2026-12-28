import { clamp, ease, mix, wave } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { PeakBarsParams } from './types'

const DESIGN = [400, 220] as const
const ROWS = 18
const PITCH = DESIGN[1] / ROWS
/** 一秒幾拍 */
const BEAT = 2
/** 白色的蓋子停多久才往下掉、每秒掉幾格 */
const REST = 0.35
const FALL = 9
const LEFT = [255, 138, 92]
const RIGHT = [226, 74, 128]

interface Bar {
  /** 每一條的脾氣不同：起伏的快慢與跟不跟拍子 */
  phase: number
  pace: number
  punch: number
  height: number
  cap: number
  rest: number
}

const colorAt = (k: number, light: number): string =>
  `rgb(${LEFT.map((from, i) => Math.round(mix(from, RIGHT[i], k) * light)).join(' ')})`

export default defineSketch<PeakBarsParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 7)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 9, color: '#ffffff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const count = Math.round(clamp(initial.columns ?? 40, 8, 64))
  const width = DESIGN[0] / count
  const bars = Array.from({ length: count }, (): Bar => ({
    phase: random.range(0, 40), pace: random.range(0.7, 2.1), punch: random.range(0.2, 1), height: 0, cap: 0, rest: 0,
  }))
  let time = 0

  /** 低音在左邊比較大聲，跟著拍子一起跳 */
  const loudness = ({ phase, pace, punch }: Bar, k: number, gain: number) => {
    const beat = Math.exp(-(time * BEAT % 1) * 3.2) * punch * (1 - k * 0.6)
    const shape = 0.72 - 0.5 * k + 0.16 * Math.sin(k * 9 + time * 0.6)

    return ROWS * clamp((shape * (0.62 + 0.38 * wave(time * pace, phase)) + beat * 0.34) * gain, 0.03, 1)
  }

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const { speed = 1, gain = 1 } = params()
      const step = dt * speed

      time += step

      bars.forEach((bar, i) => {
        const k = i / (count - 1)
        const target = loudness(bar, k, gain)

        bar.height = still ? target : ease(bar.height, target, step, target > bar.height ? 0.03 : 0.12)
        bar.rest -= step

        if (bar.height >= bar.cap) {
          bar.cap = bar.height
          bar.rest = REST
        } else if (bar.rest < 0) bar.cap = Math.max(bar.height, bar.cap - step * FALL)

        const lit = Math.round(bar.height)

        for (let row = 0; row < ROWS; row++) {
          const y = DESIGN[1] - (row + 1) * PITCH

          pen.rect(i * width + 0.8, y + 0.8, width - 1.6, PITCH - 1.6, row < lit ? colorAt(k, 0.62 + 0.38 * row / ROWS) : 'rgba(255,255,255,.045)')
        }

        pen.rect(i * width + 0.8, DESIGN[1] - Math.max(1, Math.ceil(bar.cap)) * PITCH - 1, width - 1.6, 2.6, '#ffffff')
      })
    },
  }
})
