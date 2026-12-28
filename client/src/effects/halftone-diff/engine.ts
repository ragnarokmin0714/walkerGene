import { clamp, TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { HalftoneDiffParams } from './types'

const DESIGN = [360, 220] as const
const COLUMNS = 30
const ROWS = 20
const PITCH = 5.6
const TOP = 18
const RIGHT = DESIGN[0] - COLUMNS * PITCH
const DIFF = { base: 200, height: 44 }
const BLOBS = 5

/** 兩張印出來的網點：越黑的地方方塊越大。右邊那張有一小塊不一樣，下面的長條指出在哪裡 */
export default defineSketch<HalftoneDiffParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 10)
  const pen = createPaperPen(ctx, env.fonts)
  const blobs = Array.from({ length: BLOBS }, () => ({
    phase: random.range(0, TAU), pace: random.range(0.18, 0.42), size: random.range(3, 6), weight: random.range(0.35, 0.8),
  }))
  let time = 0

  /** 幾團慢慢漂的影子疊起來 */
  const shadeAt = (x: number, y: number): number => {
    let shade = 0.05

    for (const { phase, pace, size, weight } of blobs) {
      const dx = x - COLUMNS * (0.5 + 0.42 * Math.sin(time * pace + phase))
      const dy = y - ROWS * (0.5 + 0.4 * Math.cos(time * pace * 1.3 + phase * 2))

      shade += weight * Math.exp(-(dx * dx + dy * dy) / (2 * size * size))
    }

    return shade
  }
  /** 右邊那張多出來的一塊 */
  const errorAt = (x: number, y: number): number => {
    const dx = x - COLUMNS * (0.5 + 0.4 * Math.sin(time * 0.5 + blobs[0].phase))
    const dy = y - ROWS * (0.5 + 0.32 * Math.sin(time * 0.37 + blobs[1].phase))

    return Math.sin(dx * 0.9) * Math.exp(-(dx * dx + dy * dy) / 26)
  }

  const drawDots = (left: number, shades: readonly number[]) => {
    shades.forEach((shade, i) => {
      const size = PITCH * (0.16 + 0.8 * Math.sqrt(clamp(shade)))
      const [x, y] = [left + (i % COLUMNS + 0.5) * PITCH, TOP + (Math.floor(i / COLUMNS) + 0.5) * PITCH]

      pen.rect(x - size / 2, y - size / 2, size, size, PAPER.ink)
    })
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, shift = 0.5, labels = {} } = params()

      time += dt * speed

      const cells = Array.from({ length: COLUMNS * ROWS }, (_unused, i) => [i % COLUMNS, Math.floor(i / COLUMNS)])
      const reference = cells.map(([x, y]) => shadeAt(x, y))
      const remade = cells.map(([x, y], i) => reference[i] + errorAt(x, y) * shift)
      const gaps = Array.from({ length: COLUMNS }, (_unused, column) =>
        cells.reduce((sum, [x], i) => (x === column ? sum + Math.abs(clamp(reference[i]) - clamp(remade[i])) : sum), 0) / ROWS)

      drawDots(0, reference)
      drawDots(RIGHT, remade)
      gaps.forEach((gap, i) => {
        const pitch = DESIGN[0] / COLUMNS
        const height = 2 + Math.min(1, gap * 4.5) * DIFF.height

        pen.rect(i * pitch, DIFF.base - height, pitch - 1.6, height, gap > 0.06 ? PAPER.ink : PAPER.faint)
      })
      pen.line([0, DIFF.base + 0.5], [DESIGN[0], DIFF.base + 0.5], PAPER.ink, 1)
      if (labels.left) pen.text(labels.left, 0, 11, { weight: 800 })
      if (labels.right) pen.text(labels.right, RIGHT, 11, { weight: 800 })
      if (labels.diff) pen.text(labels.diff, 0, 215, { weight: 800 })
    },
  }
})
