import { createLayer } from '../core/layer'
import { clamp, ease, TAU } from '../core/math'
import { createPageView, pageBoxes } from '../core/page-view'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { layTrail, type Step } from './trail'
import type { FootPrintsParams } from './types'

const INK = '#17181b'
/** 走到畫面的這個高度就踩下去 */
const FRONT = 0.72
/** 跟著滑鼠的腳印：幾秒踩一步、幾秒後消失 */
const [PACE, FADE] = [0.17, 4.5]

/** 一隻右腳的鞋印，長度是 1；中間的紋路與斑點是沒沾到墨的地方 */
function paintSole(ctx: CanvasRenderingContext2D, random: Random) {
  ctx.translate(0.5, 0.5)
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-0.07, -0.49)
  ctx.bezierCurveTo(0.12, -0.52, 0.2, -0.3, 0.17, -0.12)
  ctx.bezierCurveTo(0.15, 0.02, 0.1, 0.08, 0.11, 0.2)
  ctx.bezierCurveTo(0.14, 0.38, 0.1, 0.49, 0, 0.49)
  ctx.bezierCurveTo(-0.11, 0.49, -0.13, 0.36, -0.1, 0.22)
  ctx.bezierCurveTo(-0.08, 0.08, -0.17, 0, -0.18, -0.16)
  ctx.bezierCurveTo(-0.19, -0.34, -0.16, -0.46, -0.07, -0.49)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = 0.022
  ctx.beginPath()
  for (const y of [-0.4, -0.33, -0.26, -0.19, -0.12, -0.05, 0.14, 0.27, 0.34, 0.41]) {
    ctx.moveTo(-0.2, y + 0.02)
    ctx.quadraticCurveTo(0, y - 0.03, 0.2, y + 0.02)
  }
  ctx.stroke()
  for (let i = 0; i < 150; i++) {
    ctx.globalAlpha = random.range(0.3, 1)
    ctx.beginPath()
    ctx.arc(random.range(-0.2, 0.2), random.range(-0.5, 0.5), random.range(0.002, 0.013), 0, TAU)
    ctx.fill()
  }
}

export default defineSketch<FootPrintsParams>(({ ctx, initial, params, redraw }) => {
  const { seed = 9 } = initial
  const page = createPageView(ctx.canvas)
  const sole = createLayer(1, 1)
  const listeners = new AbortController()
  let steps: Step[] = []
  /** 每個腳印踩下去多少，0 到 1 */
  let pressed: number[] = []
  let laid = ''
  let dry: DOMRect[] = []
  let guest: (Step & { age: number })[] = []
  let target: { x: number, y: number } | null = null
  let wait = 0
  let pageTop = 0
  let isStill = false

  const stamp = ({ x, y, heading, foot }: Step, length: number, alpha: number, scale: number, ratio: number) => {
    if (alpha < 0.01) return

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(x + Math.cos(heading) * foot * length * 0.24, y + Math.sin(heading) * foot * length * 0.24)
    ctx.rotate(heading + foot * 0.12)
    ctx.scale(foot * length * scale, length * scale)
    ctx.drawImage(sole(0, Math.round(length * ratio * 1.4), (layer) => paintSole(layer, createRandom(seed))), -0.5, -0.5, 1, 1)
    ctx.restore()
  }

  /** 會踩到不能踩的東西嗎 */
  const isDry = ({ x, y }: Step, margin: number) => dry.some(({ left, right, top, bottom }) => (
    x > left - margin && x < right + margin && y > top - margin && y < bottom + margin))

  /** 跟著滑鼠走一步；離得夠遠才走 */
  const follow = (stride: number, dt: number) => {
    wait -= dt
    for (const step of guest) step.age += dt
    guest = guest.filter(({ age }) => age < FADE)
    if (!target || wait > 0) return

    const last = guest.at(-1) ?? { x: target.x - stride * 3, y: target.y + stride, foot: -1 as const }
    const [dx, dy] = [target.x - last.x, target.y - last.y]
    const distance = Math.hypot(dx, dy)

    if (distance < stride * 1.2) return

    // 滑鼠跑太遠就從近一點的地方追，不要一路走到天荒地老
    const skip = Math.max(0, distance - stride * 7)

    guest.push({
      x: last.x + dx / distance * (stride + skip), y: last.y + dy / distance * (stride + skip),
      heading: Math.atan2(dx, -dy), foot: last.foot === 1 ? -1 : 1, age: 0,
    })
    wait = PACE
  }

  window.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType !== 'mouse') return

    const { left, top } = ctx.canvas.getBoundingClientRect()

    target = { x: clientX - left, y: clientY - top + pageTop }
  }, { signal: listeners.signal, passive: true })

  // 動畫停住時，捲動還是要重畫，腳印才會留在紙上
  window.addEventListener('scroll', () => isStill && redraw(), { signal: listeners.signal, passive: true })

  return {
    settle: 0,
    dispose: () => listeners.abort(),
    frame: ({ width, height, ratio, still }, dt) => {
      const { top, height: total } = page()
      const { path, narrow, avoid, size = 54 } = params()
      const length = size * clamp(width / 1280, 0.56, 1)
      const key = `${width}x${Math.round(total)}`

      pageTop = top
      isStill = still
      if (key !== laid) {
        laid = key
        dry = avoid ? pageBoxes(ctx.canvas, avoid) : []
        steps = layTrail(width < 768 && narrow || path, width, total, length * 1.25).filter((step) => !isDry(step, length * 0.65))
        pressed = steps.map(({ y }) => Number(y < top + height * FRONT))
      }
      ctx.translate(0, -top)
      steps.forEach((step, i) => {
        const wanted = Number(step.y < top + height * FRONT)

        // 要等前一步踩下去才輪到這一步；已經捲過頭的不必再等
        pressed[i] = still || step.y < top ? wanted : ease(pressed[i], wanted && (pressed[i - 1] ?? 1) > 0.5 ? 1 : wanted && pressed[i], dt, 0.07)
        if (step.y > top - length && step.y < top + height + length) {
          stamp(step, length, pressed[i] * 0.86, 1.35 - 0.35 * pressed[i], ratio)
        }
      })
      if (still) return

      follow(length * 0.8, dt)
      for (const step of guest) if (!isDry(step, length * 0.3)) stamp(step, length * 0.62, 0.55 * clamp((FADE - step.age) / 2), 1, ratio)
    },
  }
})
