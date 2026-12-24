import { clamp, ease, mix, smooth } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { SparkFlightParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DESIGN_WIDTH = 520
/** 圓圈排在 0.3 到 1 的對角線附近；圖四周的留白 */
const SCALE = { low: 0.3, high: 1 }
const INSET = { left: 40, right: 18, top: 40, bottom: 36 }
const FLIGHT = { seconds: 0.62, stagger: 0.09, lift: -46 }
const TAIL = { dots: 12, spacing: 0.035 }
const COOL_SECONDS = 2.6
const HIT = '#fff27a'

interface Target {
  x: number
  y: number
  /** 被打中後要移到的高度 */
  aim: number
  /** 剛打中是 1，慢慢降回 0 */
  heat: number
}

interface Spark {
  target: Target
  /** 飛到哪裡，0 到 1；負的是還沒出發 */
  at: number
}

/** 圓圈的座標換成畫布上的位置 */
function place({ width, height }: StageView, x: number, y: number): Point {
  const span = SCALE.high - SCALE.low

  return [
    mix(INSET.left, width - INSET.right, (x - SCALE.low) / span),
    mix(height - INSET.bottom, INSET.top, (y - SCALE.low) / span),
  ]
}

export default defineSketch<SparkFlightParams>(({ ctx, env, initial, params }) => {
  let wait = 0.3
  const { seed = 9, targets: count = 8 } = initial
  const random = createRandom(seed)
  const targets = Array.from({ length: count }, (_, i): Target => {
    const x = mix(0.4, 0.96, i / Math.max(1, count - 1))
    const y = clamp(x + random.gauss() * 0.035, 0.32, 0.995)

    return { x, y, aim: y, heat: 0 }
  })
  const sparks: Spark[] = []
  const pen = createTerminalPen(ctx, env.fonts)

  const step = (dt: number) => {
    const { speed = 1, volley = 4 } = params()

    for (const target of targets) {
      target.heat = Math.max(0, target.heat - dt / COOL_SECONDS)
      target.y = ease(target.y, target.aim, dt, 0.4)
    }

    if ((wait -= dt * speed) > 0) return

    const first = random.index(count)

    wait = random.range(0.6, 1.3)

    const amount = 1 + random.index(volley)

    for (let i = 0; i < amount; i++) {
      sparks.push({ target: targets[(first + i) % count], at: -i * FLIGHT.stagger })
    }
  }

  const drawTargets = (view: StageView) => {
    const spots = targets.map(({ x, y }) => place(view, x, y))

    pen.line(place(view, SCALE.low, SCALE.low), place(view, SCALE.high, SCALE.high), INK.dim, 1.4, [5, 5])
    pen.poly(spots, '#c3cfde', 1.5)

    targets.forEach(({ heat }, i) => {
      const [x, y] = spots[i]
      const radius = Math.max(5, 10 - i * 0.6)

      if (heat <= 0.04) {
        pen.disc(x, y, radius, 'rgba(62,118,170,.45)')
        pen.ring(x, y, radius, '#8fd0ee', 2)

        return
      }

      pen.glow(x, y, radius * 2.5, INK.yellow, Math.min(1, heat * 1.6))
      ctx.globalAlpha = Math.min(1, heat * 2.4)
      pen.disc(x, y, radius * 0.8, HIT)
      ctx.globalAlpha = 1
      pen.ring(x, y, radius, INK.yellow, 2)
    })
  }

  const drawSparks = (view: StageView, dt: number) => {
    const { origin = [0.03, 0.12] } = params()
    const [startX, startY] = [origin[0] * view.width, origin[1] * view.height]

    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i]

      spark.at += dt / FLIGHT.seconds
      if (spark.at < 0) continue

      const [endX, endY] = place(view, spark.target.x, spark.target.y)
      const along = (at: number): Point => {
        const k = smooth(at)

        return [mix(startX, endX, k), mix(startY, endY, k) + FLIGHT.lift * Math.sin(Math.PI * at)]
      }
      const head = Math.min(1, spark.at)

      for (let dot = 1; dot < TAIL.dots; dot++) {
        const at = head - dot * TAIL.spacing

        if (at < 0) break

        ctx.globalAlpha = 0.5 * (1 - dot / TAIL.dots)
        pen.disc(...along(at), 1.3, INK.yellow)
      }

      ctx.globalAlpha = 1
      pen.glow(...along(head), 11, INK.yellow)
      pen.disc(...along(head), 3, '#fffbd0')
      if (spark.at < 1) continue

      spark.target.heat = 1
      spark.target.aim = clamp(spark.target.x + random.gauss() * 0.035, 0.32, 0.995)
      sparks.splice(i, 1)
    }
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      step(dt)
      drawTargets(view)
      drawSparks(view, dt)
    },
  }
})
