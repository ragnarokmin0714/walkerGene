import { ease, mix, smooth, TAU } from '../core/math'
import { PAPER } from '../core/paper'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

const BUNDLES = 5
const STRANDS = 15
/** 一束線隔幾秒換一個地方 */
const STAY = 3.4
const BEADS = 18

interface Bundle {
  from: number
  to: number
  /** 還有幾秒要換地方 */
  left: number
  /** 線束散開的那一頭離中心多遠 */
  depth: number
  strands: readonly { offset: number, reach: number, width: number }[]
}

/** 輪子裡面一團細線，中間有幾束特別黑，每隔幾秒甩到別的地方 */
export function createThreads(pen: Pen, random: Random, count: number, radius: number) {
  const { ctx } = pen
  const threads = Array.from({ length: count }, () => ({
    from: random.range(0, TAU), to: random.range(0, TAU), pace: random.range(-0.05, 0.05), pull: random.range(0.02, 0.8), weight: random.index(3),
  }))
  const bundles = Array.from({ length: BUNDLES }, (_, i): Bundle => ({
    from: random.range(-1, 1), to: random.range(-1, 1), left: STAY * (i + 1) / BUNDLES, depth: random.range(0.45, 0.8),
    strands: Array.from({ length: STRANDS }, () => ({
      offset: random.range(-1, 1), reach: random.range(0.7, 1.25), width: random.range(0.6, 1.7),
    })),
  }))
  let time = 0

  const at = (angle: number, share = 1): Point => [Math.cos(angle) * radius * share, Math.sin(angle) * radius * share]

  const drawThreads = () => {
    for (const [weight, alpha] of [0.3, 0.42, 0.6].entries()) {
      ctx.beginPath()

      for (const thread of threads) {
        if (thread.weight !== weight) continue

        const [from, to] = [thread.from + time * thread.pace, thread.to - time * thread.pace * 0.6]
        const middle = (from + to) / 2

        ctx.moveTo(...at(from))
        ctx.quadraticCurveTo(...at(middle, thread.pull * Math.cos((to - from) / 2)), ...at(to))
      }

      ctx.strokeStyle = `rgba(23,20,15,${alpha})`
      ctx.lineWidth = 0.55 + weight * 0.12
      ctx.stroke()
    }
  }

  const drawBundle = (bundle: Bundle, index: number) => {
    const { from, depth, strands } = bundle
    const swing = 0.12 * Math.sin(time * 0.9 + index)

    for (const { offset, reach, width } of strands) {
      const root = from + offset * 0.045
      const tip = from + swing + offset * 0.2
      const share = mix(1, depth, reach)

      ctx.beginPath()
      ctx.moveTo(...at(root))
      ctx.quadraticCurveTo(...at(from + swing * 0.5, 0.92), ...at(tip, share))
      ctx.strokeStyle = PAPER.ink
      ctx.lineWidth = width
      ctx.stroke()
      // 變細之後一直連到對面
      ctx.beginPath()
      ctx.moveTo(...at(tip, share))
      ctx.quadraticCurveTo(...at(tip + 0.5, 0.2), ...at(from + Math.PI * 0.8 + offset))
      ctx.strokeStyle = 'rgba(23,20,15,.3)'
      ctx.lineWidth = 0.6
      ctx.stroke()
    }
  }

  /** 沿著一條弧排開的小圓圈，一顆一顆亮過去 */
  const drawBeads = () => {
    for (let i = 0; i < BEADS; i++) {
      const [x, y] = at(-0.62 + i * 0.045 + 0.05 * Math.sin(time * 0.2), 0.5 + i * 0.02)
      const isOn = Math.floor(time * 6) % BEADS === i

      pen.ring(x, y, i % 5 ? 2 : 3.2, PAPER.ink, i % 5 ? 0.7 : 1.2)
      if (isOn) pen.disc(x, y, 3.2, PAPER.ink)
    }
  }

  return (dt: number, still: boolean) => {
    time += dt

    for (const bundle of bundles) {
      bundle.left -= dt

      if (bundle.left < 0) {
        bundle.left = STAY
        bundle.to = random.range(-1, 1)
      }

      bundle.from = still ? bundle.to : ease(bundle.from, bundle.to, dt, 0.35 + 0.3 * smooth(bundle.depth))
    }

    drawThreads()
    bundles.forEach(drawBundle)
    drawBeads()
  }
}
