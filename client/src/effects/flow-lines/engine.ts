import { mix, TAU, wave } from '../core/math'
import { createPen, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { FlowLinesParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DESIGN = { width: 1104, height: 914 }
const STEPS = 48
const SPREAD = 372
const MOTE_COLORS = ['#5cc8ff', '#5cc8ff', '#dfe6f5', '#31e08a', '#b79bff']
/** 上半部偏白紫，下半部偏綠 */
const UPPER = [[0, 'rgba(225,232,250,.75)'], [0.35, 'rgba(150,120,180,.30)'], [1, 'rgba(230,190,210,.55)']] as const
const LOWER = [[0, 'rgba(50,225,120,.70)'], [0.4, 'rgba(130,215,205,.32)'], [1, 'rgba(90,240,225,.70)']] as const

interface Bundle {
  count: number
  left: number
  right: number
  middle: number
  time: number
}

interface Mote {
  line: number
  at: number
  speed: number
  color: string
}

/** 第 index 條線上 k（0 到 1）的位置：中間鼓起、兩端收在節點 */
function linePoint({ count, left, right, middle, time }: Bundle, index: number, k: number): Point {
  const offset = index / (count - 1) * 2 - 1
  const distance = Math.abs(offset)
  const bulge = Math.sin(Math.PI * k) ** 0.72
  const sway = wave(k * 2.2 + time * 0.22, offset < 0 ? 1 : 5) * 62 * distance +
    wave(k * 5 + time * 0.3, index * 0.07) * 10

  return [
    mix(left, right, k) + Math.sin(TAU * k) * -26 * distance,
    middle - (offset < 0 ? 1 : -1) * bulge * distance ** 0.8 * SPREAD - bulge * sway,
  ]
}

function drawBackdrop({ ctx }: Pen, { left, right }: Bundle, height: number) {
  const x = (left + right) / 2 - 2
  const y = height / 2 - 17
  const gradient = ctx.createRadialGradient(x, y, 60, x, y, 560)

  gradient.addColorStop(0, 'rgba(120,14,70,.34)')
  gradient.addColorStop(0.6, 'rgba(90,10,40,.20)')
  gradient.addColorStop(1, 'rgba(40,4,20,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(x - 560, 0, 1120, height)
}

/** 最外側的兩條線旁邊散落的塵粒 */
function drawDust({ ctx }: Pen, bundle: Bundle, index: number) {
  ctx.fillStyle = '#d9dff0'

  for (let i = 0; i < 90; i++) {
    const [x, y] = linePoint(bundle, index, (i / 90 + bundle.time * 0.02) % 1)

    ctx.fillRect(x + Math.sin(i * 9) * 5, y + Math.cos(i * 7) * 6 - 8, 1.8, 1.8)
  }
}

function drawLines(pen: Pen, bundle: Bundle) {
  const { ctx } = pen
  const [upper, lower] = [UPPER, LOWER].map((stops) => {
    const gradient = ctx.createLinearGradient(bundle.left, 0, bundle.right, 0)

    for (const [at, color] of stops) gradient.addColorStop(at, color)

    return gradient
  })

  for (let i = 0; i < bundle.count; i++) {
    const u = i / (bundle.count - 1)
    const points = Array.from({ length: STEPS + 1 }, (_, k) => linePoint(bundle, i, k / STEPS))

    ctx.globalAlpha = 0.22 + 0.5 * Math.abs(u * 2 - 1) ** 3
    pen.poly(points, u < 0.5 ? upper : lower, 1.1)

    if (i === 0 || i === bundle.count - 1) {
      ctx.globalAlpha = 0.8
      drawDust(pen, bundle, i)
    }
  }

  ctx.globalAlpha = 1
}

/** 走完一條線之後換一條，偏好最外側的幾條 */
function rerouteMote(mote: Mote, random: Random, count: number) {
  mote.at = 0

  if (random.next() < 0.5) mote.line = Math.floor(random.range(0, 5))
  else if (random.next() < 0.6) mote.line = count - 1 - Math.floor(random.range(0, 5))
  else mote.line = Math.floor(random.range(0, count))
}

function drawNodes(pen: Pen, { left, right, middle, time }: Bundle) {
  const { ctx } = pen
  const beat = Math.sin(time * 4)

  for (const [x, color] of [[left, '#dfe6f5'], [right, '#cfe8d8']] as const) {
    pen.glow(x, middle, 34 + 5 * beat, color, 0.55)
    ctx.globalAlpha = 0.75
    pen.ring(x, middle, 20 + 1.5 * beat, color, 2)
    ctx.globalAlpha = 1
    pen.disc(x, middle, 5, '#fff')
  }
}

/** 匯流線：一束線從左邊的節點鼓起，再收進右邊的節點，光點沿線移動 */
export default defineSketch<FlowLinesParams>(({ ctx, env, initial }) => {
  const { seed = 9, lines: count = 46, motes: moteCount = 34, inset = [76, 76] } = initial
  const random = createRandom(seed)
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 11, color: '#8792a6', glow: [[0.3, 'a0'], [0.6, '30']],
  })
  const motes = Array.from({ length: moteCount }, (): Mote => ({
    line: Math.floor(random.range(0, count)),
    at: random.next(),
    speed: random.range(0.05, 0.17),
    color: random.pick(MOTE_COLORS),
  }))
  let time = 0

  const frame = (view: StageView, dt: number) => {
    time += dt

    const [left, right] = [inset[0], view.width - inset[1]]
    const bundle = { count, left, right, middle: view.height / 2 - 5, time }

    drawBackdrop(pen, bundle, view.height)
    ctx.globalCompositeOperation = 'lighter'
    drawLines(pen, bundle)

    for (const mote of motes) {
      mote.at += dt * mote.speed
      if (mote.at > 1) rerouteMote(mote, random, count)

      const [x, y] = linePoint(bundle, mote.line, mote.at)

      pen.glow(x, y, 15, mote.color, 0.9)
      pen.disc(x, y, 3.6, '#f2faff')
    }

    ctx.globalCompositeOperation = 'source-over'
    drawNodes(pen, bundle)
  }

  return {
    frame,
    designWidth: (width, height) => Math.max(DESIGN.width, DESIGN.height * width / height),
  }
})
