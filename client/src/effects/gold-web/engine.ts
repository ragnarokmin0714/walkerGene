import { clamp, TAU } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { GoldWebParams } from './types'
import type { StageView } from '../core/stage'

interface Dot {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

const GOLD = '253, 208, 132'
/** 這麼近才連線 */
const REACH = 300
const LINE_WIDTH = 2
const LINE_ALPHA = 0.4
/** 點的大小一起變大變小，最大是幾像素、幾秒一次 */
const [BIG, BREATH] = [5, 6]
/** 點一下多幾個；最多到幾個，免得線越來越多畫不動 */
const [PUSH, MOST] = [4, 140]

/** 登入視窗背後的網子；數值照 2018 年用的設定檔 */
export default defineSketch<GoldWebParams>(({ ctx, initial }) => {
  const { density = 40, speed = 75, seed = 18 } = initial
  const random = createRandom(seed)
  const listeners = new AbortController()
  const { signal } = listeners
  const dots: Dot[] = []
  let pointer: Pick<Dot, 'x' | 'y'> | null = null
  let time = 0

  const add = (x: number, y: number) => dots.push({
    x, y, vx: random.range(-speed, speed), vy: random.range(-speed, speed), radius: random.range(0.4, 1) * BIG,
  })

  const at = ({ offsetX, offsetY }: PointerEvent) => ({ x: offsetX, y: offsetY })

  ctx.canvas.addEventListener('pointermove', (event) => {
    pointer = at(event)
  }, { signal })
  ctx.canvas.addEventListener('pointerleave', () => {
    pointer = null
  }, { signal })
  ctx.canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = at(event)

    for (let i = 0; i < PUSH && dots.length < MOST; i++) add(x, y)
  }, { signal })

  const move = (dot: Dot, { width, height }: StageView, dt: number) => {
    dot.x += dot.vx * dt
    dot.y += dot.vy * dt
    // 整個離開畫面才從對面進來
    if (dot.x < -BIG) dot.x = width + BIG
    if (dot.x > width + BIG) dot.x = -BIG
    if (dot.y < -BIG) dot.y = height + BIG
    if (dot.y > height + BIG) dot.y = -BIG
  }

  const link = (a: Pick<Dot, 'x' | 'y'>, b: Dot, strength: number) => {
    const alpha = strength * (1 - Math.hypot(a.x - b.x, a.y - b.y) / REACH)

    if (alpha <= 0) return

    ctx.strokeStyle = `rgba(${GOLD}, ${alpha})`
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }

  return {
    settle: 1,
    dispose: () => listeners.abort(),
    frame: (view, dt) => {
      const wanted = clamp(view.width * view.height / 800_000 * density, 14, 90)

      time += dt
      while (dots.length < wanted) add(random.range(0, view.width), random.range(0, view.height))
      ctx.lineWidth = LINE_WIDTH
      dots.forEach((dot, i) => {
        move(dot, view, dt)
        for (let j = 0; j < i; j++) link(dot, dots[j], LINE_ALPHA)
        if (pointer) link(pointer, dot, 1)
      })
      ctx.fillStyle = `rgb(${GOLD})`
      for (const { x, y, radius } of dots) {
        ctx.beginPath()
        ctx.arc(x, y, Math.max(0.6, radius * (0.55 + 0.45 * Math.cos(time * TAU / BREATH))), 0, TAU)
        ctx.fill()
      }
    },
  }
})
