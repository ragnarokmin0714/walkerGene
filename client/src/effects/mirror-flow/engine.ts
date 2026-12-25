import { clamp } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import type { MirrorFlowParams } from './types'

const DESIGN = [231, 165] as const
const BARS = 46
const BAR = { x: 11, pitch: 4.57, width: 3.6, height: 62 }
/** 上半的底與下半的頂，中間留一條縫 */
const [FLOOR, CEILING] = [72, 74]
const RATIO = { x: 11, y: 159, width: 209 }
const UP = '#5ce5c5'
const DOWN = '#ff4d7a'
const STEP = 0.11
const [LOW, HIGH] = [0.04, 0.96]

/** 在 0.6 附近來回的一串數字 */
function createWalk(random: Random): number[] {
  const values: number[] = []
  let value = 0.6

  for (let i = 0; i < BARS; i++) {
    value = clamp(value + (random.next() - 0.5) * 0.2 + (0.6 - value) * 0.06, LOW, HIGH)
    values.push(value)
  }

  return values
}

function advanceWalk(random: Random, values: number[]) {
  const last = values[values.length - 1]

  values.push(clamp(last + (random.next() - 0.5) * 0.2 + (0.6 - last) * 0.09, LOW, HIGH))
  values.shift()
}

export default defineSketch<MirrorFlowParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 21)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 11, color: UP, weight: 700, glow: [[0.18, 'b3'], [0.45, '38']] })
  const sides = [createWalk(random), createWalk(random)]
  const advance = createTicker(STEP, () => {
    for (const side of sides) advanceWalk(random, side)
  })
  let time = 0

  const fade = (from: number, to: number, [first, second]: readonly [string, string]) => {
    const gradient = ctx.createLinearGradient(0, from, 0, to)

    gradient.addColorStop(0, first)
    gradient.addColorStop(1, second)

    return gradient
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed
      advance(dt * speed)

      const upFill = fade(12, 73, ['#74f5d8', '#1e6f62'])
      const downFill = fade(73, 134, ['#8a1f42', '#ff5c86'])

      for (let i = 0; i < BARS; i++) {
        const [up, down] = [sides[0][i] * BAR.height, sides[1][i] * BAR.height]
        const x = BAR.x + i * BAR.pitch

        pen.rect(x, FLOOR - up, BAR.width, up, upFill)
        pen.rect(x, CEILING, BAR.width, down, downFill)
        if (i % 3) continue

        pen.rect(x + 1, FLOOR - 3 - up - 3 * Math.sin(time * 3 + i), 1.2, 1.2, UP)
        pen.rect(x + 1, CEILING + 4 + down, 1.2, 1.2, DOWN)
      }

      const [ups, downs] = sides.map((side) => side.reduce((sum, value) => sum + value, 0))
      const share = ups / (ups + downs)
      const [upText, downText] = [share, 1 - share].map((part) => `${(part * 100).toFixed(1)}%`)

      pen.text(labels.up ? `${labels.up} ${upText}` : upText, RATIO.x, 154)
      pen.text(labels.down ? `${downText} ${labels.down}` : downText, RATIO.x + RATIO.width, 154, { color: DOWN, align: 'right' })
      pen.rect(RATIO.x, RATIO.y, RATIO.width * share, 1.8, UP)
      pen.rect(RATIO.x + RATIO.width * share, RATIO.y, RATIO.width * (1 - share), 1.8, DOWN)
    },
  }
})
