import { UnsupportedError } from '../core/context'
import { createPen, translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createCurves, pointOn, type Curve } from './curves'
import { CENTER, createLight, SIZE } from './light'
import { createNodes } from './nodes'
import { createSwarm } from './swarm'
import type { StrandSwarmParams } from './types'
import type { Point } from '../core/types'

const CURVES = 118
const DUST = 26000
/** 線的中心比光團低一點；一單位在左右與上下各是幾個設計稿像素 */
const ORIGIN: Point = [318, 348]
const REACH: Point = [246, 262]
/** 塵埃很多，解析度到這裡就夠細 */
const MAX_RATIO = 1.5

/** 線上的一點在畫面的哪裡，以及離觀眾多近 */
function toScreen(curve: Curve, time: number, back: number) {
  const [x, y, z] = pointOn(curve, time, back)
  const near = 3.2 / (3.2 - z)

  return { x: ORIGIN[0] + x * near * REACH[0], y: ORIGIN[1] - y * near * REACH[1], z }
}

/** 有些線的頭是一團光，像彗星 */
function drawComets(pen: Pen, curves: readonly Curve[], time: number) {
  curves.forEach((curve, i) => {
    if (!curve.isComet) return

    const { x, y, z } = toScreen(curve, time, 0)
    const size = 17 + 14 * (z + 1.1) * (0.5 + i % 5 * 0.25)

    pen.glow(x, y, size, i % 3 ? '#ffc98a' : '#6fb8ff', 0.42)
    pen.glow(x, y, size * 0.5, '#fff3e0', 0.62)
  })
}

/** 沒有 WebGL 時只畫線，不畫塵埃 */
function drawPlain(pen: Pen, curves: readonly Curve[], time: number) {
  for (const curve of curves) {
    const points = Array.from({ length: 36 }, (_, k): Point => {
      const { x, y } = toScreen(curve, time, k / 36)

      return [x, y]
    })

    pen.poly(points, translucent(curve.color, 0.4), 0.9)
    pen.disc(...points[0], 2.4, '#fff')
  }
}

function trySwarm(random: Random, curves: readonly Curve[], dust: number) {
  try {
    return createSwarm(random, curves, dust)
  } catch (error) {
    if (error instanceof UnsupportedError) return null
    throw error
  }
}

export default defineSketch<StrandSwarmParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 21)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 11, color: '#fff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const curves = createCurves(random, initial.curves ?? CURVES)
  const swarm = trySwarm(random, curves, initial.dust ?? DUST)
  const drawLight = createLight(pen, random)
  const nodes = createNodes(pen, initial.nodes ?? [])
  let time = 0

  return {
    design: SIZE,
    dispose: swarm?.dispose,
    frame: ({ width, height, ratio, still }, dt) => {
      const step = dt * (params().speed ?? 1)
      // 畫面比設計稿寬或高時，多出來的部分也要畫到
      const [left, top] = [(SIZE[0] - width) / 2, (SIZE[1] - height) / 2]
      const edges: Point = [left, left + width]

      time += step
      nodes.advance(step, still)
      ctx.globalCompositeOperation = 'lighter'
      drawLight(time, edges)
      drawComets(pen, curves, time)
      if (!swarm) drawPlain(pen, curves, time)
      nodes.drawBundles(CENTER, edges, time)
      ctx.globalCompositeOperation = 'source-over'

      if (swarm) {
        const layer = swarm.paint({ width, height, ratio: Math.min(ratio, MAX_RATIO) }, {
          time, center: [ORIGIN[0] - left, ORIGIN[1] - top], reach: REACH,
        })

        ctx.drawImage(layer, left, top, width, height)
      }

      nodes.drawLabels()
    },
  }
})
