import { UnsupportedError } from '../core/context'
import { clamp, smooth, TAU } from '../core/math'
import { createPen, type Pen } from '../core/pen'
import { createProbes } from '../core/probes'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createFiberLayer, createFibers, placeOf, type BloomFrame, type Fiber } from './fibers'
import type { FiberBloomParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [640, 640] as const
const CENTER: Point = [320, 320]
const RADIUS = 262
/** 花開滿的時候剛好碰到外面那圈刻度 */
const REACH = 240
/** 纖維很多，解析度到這裡就夠細 */
const MAX_RATIO = 1.5
/** 打開又縮起來一次幾秒 */
const BREATH = 13
const SPARKS = 26
const COLORS = ['#ff9a76', '#7fe3c8', '#ff4f6d', '#ffc56b', '#9fb4ff', '#ff9ac0', '#a8e6cf', '#c4a6f5', '#ffb48c', '#8fd0ea']

function tryLayer(fibers: readonly Fiber[]) {
  try {
    return createFiberLayer(fibers)
  } catch (error) {
    if (error instanceof UnsupportedError) return null
    throw error
  }
}

/** 沒有 WebGL 時只畫一部分的纖維 */
function drawPlain(pen: Pen, fibers: readonly Fiber[], frame: BloomFrame) {
  const step = Math.ceil(fibers.length / 900)

  for (let i = 0; i < fibers.length; i += step) {
    const points = Array.from({ length: 9 }, (_, k): Point => {
      const [x, y] = placeOf(fibers[i], k / 8, frame)

      return [CENTER[0] + x * frame.reach, CENTER[1] - y * frame.reach]
    })

    pen.poly(points, 'rgba(255,60,40,.22)', 1)
  }
}

export default defineSketch<FiberBloomParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 19)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 11, color: '#ffffff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const fibers = createFibers(random, Math.round(clamp(initial.lines ?? 6500, 500, 12000)))
  const layer = tryLayer(fibers)
  const count = Math.round(clamp(initial.probes ?? 10, 0, 12))
  const drawProbes = createProbes(pen, random, { center: CENTER, radius: RADIUS, colors: COLORS, count })
  const sparks = Array.from({ length: SPARKS }, () => ({
    angle: random.range(0, TAU), depth: random.range(0.35, 0.95), pace: random.range(0.4, 1.6), size: random.range(4, 13),
  }))
  let time = BREATH * 0.3

  return {
    design: DESIGN,
    settle: 2,
    dispose: layer?.dispose,
    frame: ({ width, height, ratio }, dt) => {
      const { speed = 1, petals = 5 } = params()

      time += dt * speed

      // 大部分的時間停在打開或縮起來，中間很快地變過去
      const open = smooth(clamp(0.5 + 1.1 * Math.sin(time / BREATH * TAU)))
      const frame: BloomFrame = { time, open, petals: Math.round(petals), reach: REACH }
      const [left, top] = [(DESIGN[0] - width) / 2, (DESIGN[1] - height) / 2]

      ctx.globalCompositeOperation = 'lighter'
      if (layer) ctx.drawImage(layer.paint({ width, height, ratio: Math.min(ratio, MAX_RATIO) }, frame), left, top, width, height)
      else drawPlain(pen, fibers, frame)

      for (const { angle, depth, pace, size } of sparks) {
        const [x, y] = [
          CENTER[0] + Math.cos(angle + time * 0.03) * depth * RADIUS,
          CENTER[1] + Math.sin(angle + time * 0.03) * depth * RADIUS * (0.4 + 0.6 * open),
        ]

        pen.glow(x, y, size, '#ffb08a', 0.35 + 0.35 * Math.sin(time * pace + angle * 5))
      }

      ctx.globalCompositeOperation = 'source-over'
      if (count) drawProbes(time, '#ff8a5c')
    },
  }
})
