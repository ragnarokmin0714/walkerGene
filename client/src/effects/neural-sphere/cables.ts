import { clamp, mix } from '../core/math'
import type { Projection } from './engine'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

const CANDIDATES = 26
const SEGMENTS = 44

interface Cable {
  node: number
  color: string
  time: number
}

/** 從候選節點裡挑一個偏右、朝向觀眾的，線才不會橫越整顆球 */
function pickNode(random: Random, { x, z }: Projection): number {
  let best = 0
  let score = -9

  for (let i = 0; i < CANDIDATES; i++) {
    const node = random.index(x.length)
    const value = x[node] * 0.9 + z[node] * 0.6 + random.next() * 0.9

    if (z[node] > 0 && value > score) {
      score = value
      best = node
    }
  }

  return best
}

/** 訊號線：從球面甩出去接到旁邊，停一下再淡掉 */
export function createCables(random: Random, colors: readonly string[]) {
  const cables: Cable[] = []
  let wait = 0.6

  const step = (dt: number, projection: Projection) => {
    wait -= dt
    if (wait >= 0) return

    wait = random.range(0.5, 1.05)
    cables.push({ color: random.pick(colors), node: pickNode(random, projection), time: 0 })
  }

  const drawCable = (pen: Pen, cable: Cable, from: Point, to: Point) => {
    const { ctx } = pen
    const grown = 1 - (1 - Math.min(1, cable.time / 0.38)) ** 2
    const alpha = clamp(1 - (cable.time - 1.15) / 0.45)
    const middle = mix(from[0], to[0], 0.62)
    const points = Array.from({ length: SEGMENTS + 1 }, (_, i): Point => {
      const t = i / SEGMENTS * grown
      const u = 1 - t

      return [
        u ** 3 * from[0] + 3 * u * u * t * middle + 3 * u * t * t * middle + t ** 3 * to[0],
        u ** 3 * from[1] + 3 * u * u * t * from[1] + 3 * u * t * t * to[1] + t ** 3 * to[1],
      ]
    })
    const [headX, headY] = points[SEGMENTS]

    ctx.globalAlpha = alpha
    ctx.shadowColor = cable.color
    ctx.shadowBlur = 8
    pen.poly(points, cable.color, 3)
    ctx.shadowBlur = 0

    if (alpha > 0.5) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(headX - 4, headY - 4, 8, 8)
    }

    ctx.globalAlpha = 1

    return alpha > 0
  }

  const draw = (pen: Pen, dt: number, locate: (node: number) => Point, target: Point) => {
    for (let i = cables.length - 1; i >= 0; i--) {
      cables[i].time += dt
      if (!drawCable(pen, cables[i], locate(cables[i].node), target)) cables.splice(i, 1)
    }
  }

  return { step, draw }
}
