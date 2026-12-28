import { clamp } from '../core/math'
import { createCover } from '../core/picture'
import { fracture, type Shard } from './fracture'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

interface Piece extends Shard {
  velocity: Point
  spin: number
  tumble: number
}

/** 一整片碎掉的照片 */
export interface Pane {
  image: HTMLImageElement
  cover: ReturnType<typeof createCover>
  pieces: Piece[]
  time: number
}

/** 裂紋跑多快、碎片多快跟著鬆開（像素／秒） */
const [CRACK, RELEASE] = [5200, 2400]
const GRAVITY = 1900

/** 碎片落完、拼回去各要多久 */
export const [FALL, JOIN] = [2.2, 1.1]

const EDGE = 'rgba(255, 255, 255, 0.9)'
const BACK = '#1a1312'

/** 稍微超過再回來 */
const overshoot = (k: number): number => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2

/** 從 point 敲碎；離敲的地方越近，碎片彈得越猛 */
export const breakPane = (image: HTMLImageElement, [width, height]: Point, point: Point, random: Random): Pane => ({
  image,
  cover: createCover(),
  time: 0,
  pieces: fracture(width, height, point, random).map((shard) => {
    const { center, distance } = shard
    const push = 520 / (1 + distance / 160) / Math.max(1, distance)

    return {
      ...shard,
      velocity: [
        (center[0] - point[0]) * push + random.range(-40, 40),
        (center[1] - point[1]) * push - random.range(40, 260),
      ],
      spin: random.range(-3.4, 3.4),
      tumble: random.range(-5, 5),
    }
  }),
})

interface Pose {
  move: Point
  turn: number
  /** 翻面：1 是正面，0 是側面，-1 是背面 */
  flip: number
}

/** 用照片當花紋填滿碎片，花紋會跟著碎片一起轉 */
export function createPiecePainter(ctx: CanvasRenderingContext2D) {
  const trace = (points: readonly Point[]) => {
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
  }

  const paint = ({ points, center: [x, y] }: Piece, fill: CanvasPattern, { move, turn, flip }: Pose) => {
    ctx.save()
    ctx.translate(x + move[0], y + move[1])
    ctx.rotate(turn)
    ctx.scale(1, Math.abs(flip) < 0.04 ? 0.04 : flip)
    ctx.translate(-x, -y)
    trace(points)
    ctx.fillStyle = flip < 0 ? BACK : fill
    ctx.fill()
    // 轉到某個角度時反一下光
    ctx.globalAlpha = 0.5 * clamp(1 - Math.abs(flip - 0.8) * 6)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.lineWidth = 2
    ctx.strokeStyle = EDGE
    ctx.stroke()
    ctx.restore()
  }

  const fillOf = ({ image, cover }: Pane, [width, height]: Point, ratio: number) => {
    const fill = ctx.createPattern(cover(image, Math.round(width * ratio), Math.round(height * ratio)), 'no-repeat')

    fill?.setTransform(new DOMMatrix().scale(1 / ratio))

    return fill
  }

  return {
    falling: (pane: Pane, size: Point, ratio: number) => {
      const fill = fillOf(pane, size, ratio)

      for (const piece of pane.pieces) {
        const { velocity: [vx, vy], distance, spin, tumble, center } = piece
        const t = Math.max(0, pane.time - 0.09 - distance / RELEASE)
        const drop = vy * t + GRAVITY * t * t / 2

        if (!fill || center[1] + drop > size[1] * 2.4) continue

        paint(piece, fill, {
          move: [vx * t, drop], turn: spin * t, flip: pane.time * CRACK > distance ? Math.cos(tumble * t) : 1,
        })
      }
    },
    joining: (pane: Pane, size: Point, ratio: number) => {
      const fill = fillOf(pane, size, ratio)

      for (const piece of pane.pieces) {
        const { velocity: [vx, vy], distance, spin, tumble } = piece
        const k = 1 - overshoot(clamp((pane.time - distance / 2600) / (JOIN * 0.7)))

        if (!fill) continue

        paint(piece, fill, { move: [vx * 2.4 * k, vy * 2.4 * k], turn: spin * k * 0.7, flip: Math.cos(tumble * k * 0.5) })
      }
    },
  }
}
