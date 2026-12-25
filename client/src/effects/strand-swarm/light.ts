import { TAU } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export const SIZE = [636, 707] as const
export const CENTER: Point = [318, 344]

const BOKEH = ['#2f6bd6', '#2f6bd6', '#c9883a', '#8a5a2a']
/** 刻度圈：半徑、每秒轉幾徑度、幾格 */
const DIALS = [[268, 0.02, 150], [291, -0.015, 190]] as const
/** 每隔幾格畫一條長的 */
const LONG_EVERY = 25

const many = <T>(count: number, make: (i: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i))

/** 刻度圈：缺了幾段，外面再套四條弧線 */
function drawDials(pen: Pen, time: number) {
  const { ctx } = pen
  const [x, y] = CENTER

  for (const [radius, pace, count] of DIALS) {
    ctx.beginPath()

    for (let i = 0; i < count; i++) {
      const angle = i / count * TAU + time * pace

      if (Math.sin(angle * 3 + radius) < -0.45) continue

      const half = (i % LONG_EVERY ? 3 : 10) / 2

      ctx.moveTo(x + Math.cos(angle) * (radius - half), y + Math.sin(angle) * (radius - half))
      ctx.lineTo(x + Math.cos(angle) * (radius + half), y + Math.sin(angle) * (radius + half))
    }

    ctx.strokeStyle = 'rgba(215,210,195,.34)'
    ctx.lineWidth = 0.8
    ctx.stroke()

    for (let k = 0; k < 4; k++) {
      const from = time * pace * 2 + k * 1.6

      pen.ring(x, y, radius + 5, 'rgba(225,220,205,.3)', 0.8, from, from + 0.85)
    }
  }
}

/** 中央的光團：幾團冷暖光慢慢轉，再加一道橫的眩光 */
function drawCore(pen: Pen, time: number) {
  const { ctx } = pen
  const [x, y] = CENTER
  const pulse = 1 + 0.06 * Math.sin(time * 1.9)
  const flare = ctx.createLinearGradient(20, 0, 616, 0)

  pen.glow(x, y, 230 * pulse, '#b8763a', 0.34)
  pen.glow(x - 40, y - 26, 150 * pulse, '#4a9ae0', 0.3)
  pen.glow(x + 34, y + 30, 140, '#d9764a', 0.22)

  for (let k = 0; k < 5; k++) {
    const angle = time * (0.21 + k * 0.05) + k * 1.9
    const radius = 26 + 16 * Math.sin(time * 0.4 + k * 2)

    pen.glow(
      x + Math.cos(angle) * radius,
      y + Math.sin(angle * 1.2) * radius,
      74 + 12 * Math.sin(time + k),
      k % 2 ? '#e8f2ff' : '#ffd9b4',
      0.27,
    )
  }

  pen.glow(x, y, 60 * pulse, '#fff4e6', 0.38)
  flare.addColorStop(0, 'rgba(255,220,170,0)')
  flare.addColorStop(0.5, 'rgba(255,235,205,.85)')
  flare.addColorStop(1, 'rgba(255,220,170,0)')
  pen.rect(20, y - 0.8, 596, 1.6, flare)
  ctx.globalAlpha = 0.25
  pen.rect(120, y - 3, 396, 6, flare)
  ctx.globalAlpha = 1
}

/** 線束後面的光：散景、星星、刻度圈與中央的光團 */
export function createLight(pen: Pen, random: Random) {
  const [width] = SIZE
  const stars = many(210, () => ({
    x: random.range(0, width) / width, y: random.range(36, 666), size: random.range(0.3, 1.2), phase: random.range(0, 9),
  }))
  const marks = many(16, (i) => ({ angle: i / 16 * TAU + random.range(-0.12, 0.12), radius: random.range(262, 300) }))
  const bokeh = many(16, () => ({
    x: random.range(60, 580) / width,
    y: random.range(90, 610),
    size: random.range(9, 22),
    color: random.pick(BOKEH),
    phase: random.range(0, 9),
  }))

  /** 散景與星星撒滿整個畫面，其他的留在正中央；edges 是畫面左右兩側的位置 */
  return (time: number, [left, right]: Point) => {
    const across = (share: number) => left + share * (right - left)

    for (const { x, y, size, color, phase } of bokeh) {
      const at: Point = [across(x) + 16 * Math.sin(time * 0.2 + phase), y + 14 * Math.cos(time * 0.17 + phase)]

      pen.disc(...at, size * 0.62, translucent(color, 0.16))
      pen.glow(...at, size * 1.5, color, 0.28 + 0.12 * Math.sin(time + phase))
    }

    for (const { x, y, size, phase } of stars) {
      pen.disc(across(x), y, size * 0.7, `rgba(220,225,245,${0.25 + 0.25 * Math.sin(time * 1.7 + phase)})`)
    }

    drawDials(pen, time)

    for (const { angle, radius } of marks) {
      const x = CENTER[0] + Math.cos(angle + time * 0.015) * radius
      const y = CENTER[1] + Math.sin(angle + time * 0.015) * radius

      pen.ring(x, y, 4, 'rgba(215,215,225,.5)', 0.9)
      pen.disc(x, y, 1.3, '#dfe2ee')
    }

    drawCore(pen, time)
  }
}
