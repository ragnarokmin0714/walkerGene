import { TAU } from '../core/math'
import { rotate, trace, WHITE, type Figure } from './space'
import type { Vec3 } from '../core/earth'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 網格畫成的兩座小山，慢慢左右轉 */
export const relief: Figure = (pen, time) => {
  const height = (x: number, z: number) =>
    20 * Math.exp(-((x + 0.35) ** 2 + (z - 0.1) ** 2) * 7) +
    24 * Math.exp(-((x - 0.22) ** 2 + (z + 0.1) ** 2) * 9) +
    3 * Math.sin(x * 6 + time) * Math.cos(z * 5 + time * 0.7)
  const at = (x: number, z: number): Point => {
    const [right, , near] = rotate([x * 44, 0, z * 34], 0.35 + 0.2 * Math.sin(time * 0.3), 0)

    return [right, near * 0.42 - height(x, z) * (0.85 + 0.15 * Math.sin(time)) + 9]
  }

  for (let j = 0; j <= 15; j++) pen.poly(trace(22, (i) => at(i / 11 - 1, j / 7.5 - 1)), 'rgba(255,255,255,.62)', 0.7)
  for (let i = 0; i <= 22; i++) pen.poly(trace(15, (j) => at(i / 11 - 1, j / 7.5 - 1)), 'rgba(255,255,255,.36)', 0.6)
}

/** 兩條旋臂的星系；stars 是常態分布的點 */
export const createMeridian = (stars: readonly Vec3[]): Figure => (pen, time) => {
  const { ctx } = pen

  ctx.fillStyle = 'rgba(255,255,255,.8)'

  stars.forEach(([a, b, c], i) => {
    const radius = 4 + Math.abs(a) * 17
    const angle = radius * 0.13 + (i & 1) * Math.PI + b * 0.28 + time * 0.5
    const [x, y] = rotate([Math.cos(angle) * radius, c * 1.6, Math.sin(angle) * radius], 0, 1.05)

    ctx.fillRect(x * 0.98 + y * 0.2, y * 1.1 - x * 0.22, 1.1, 1.1)
  })

  pen.glow(0, 0, 15, '#ffffff', 0.8)
  ctx.save()
  ctx.rotate(-0.24)
  ctx.scale(1, 0.42)
  pen.ring(0, 0, 43, 'rgba(255,255,255,.35)')
  ctx.restore()
}

/** 從同一點長出去的神經，每一條都有訊號往外送 */
export function createSynapse(random: Random): Figure {
  const branches = Array.from({ length: 110 }, () => ({
    angle: random.range(0, TAU), reach: random.range(0.45, 1), bend: random.range(-0.5, 0.5), phase: random.next(),
  }))

  return (pen, time, color) => {
    const { ctx } = pen

    branches.forEach(({ angle, reach, bend, phase }, i) => {
      const aim = angle + 0.12 * Math.sin(time * 0.8 + i)
      const radius = 41 * reach * (0.94 + 0.06 * Math.sin(time * 2 + i))
      const [x, y] = [Math.cos(aim) * radius, Math.sin(aim) * radius]
      const [midX, midY] = [Math.cos(aim + bend) * radius * 0.5, Math.sin(aim + bend) * radius * 0.5 + 4]
      const k = (time * 0.7 + phase) % 1
      const u = 1 - k

      ctx.beginPath()
      ctx.moveTo(0, 6)
      ctx.quadraticCurveTo(midX, midY, x, y)
      ctx.strokeStyle = 'rgba(200,235,250,.34)'
      ctx.lineWidth = 0.7
      ctx.stroke()
      pen.disc(2 * u * k * midX + k * k * x, u * u * 6 + 2 * u * k * midY + k * k * y, 0.7, WHITE)
      pen.glow(x, y, 3.6, color, 0.7)
      pen.disc(x, y, 1.1 + 0.5 * Math.sin(time * 3 + i), WHITE)
    })
  }
}

const CORNERS: readonly Vec3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): Vec3 => [x, y, z])))
/** 只差一個方向的兩個角之間有一條邊 */
const EDGES = CORNERS.flatMap((a, i) => CORNERS.flatMap((b, j) =>
  i < j && a.filter((value, axis) => value !== b[axis]).length === 1 ? [[i, j] as const] : []))

/** 兩個方框互相反著轉，裡面一團火星 */
export const createEmber = (sparks: readonly Vec3[]): Figure => (pen, time) => {
  for (const [size, alpha, direction] of [[24, 0.95, 1], [13, 0.55, -1]] as const) {
    const corners = CORNERS.map(([x, y, z]): Point => {
      const [right, down] = rotate([x * size, y * size, z * size], time * 0.5 * direction, 0.62)

      return [right, down]
    })

    for (const [a, b] of EDGES) pen.line(corners[a], corners[b], `rgba(255,255,255,${alpha})`, 1.1)
    for (const [x, y] of corners) pen.disc(x, y, 1.4, WHITE)
  }

  for (const [a, b, c] of sparks) {
    const [x, y] = rotate([a * 11, b * 11, c * 11], time * 0.4, 0.5)

    pen.rect(x, y, 0.9, 0.9, 'rgba(255,255,255,.65)')
  }
}

/** 沙漏形的線框，光點沿著表面往下走 */
export const zenith: Figure = (pen, time) => {
  const at = (level: number, angle: number): Point => {
    const radius = 7 + 35 * Math.abs(level) ** 1.35

    return [Math.cos(angle) * radius, level * 34 + Math.sin(angle) * radius * 0.26]
  }

  for (let j = -5; j <= 5; j++) {
    pen.poly(trace(40, (i) => at(j / 5, i / 40 * TAU)), `rgba(235,240,255,${0.3 + 0.4 * Math.abs(j / 5)})`, 0.8)
  }

  for (let i = 0; i < 16; i++) {
    const angle = i / 16 * TAU + time * 0.5

    pen.poly(trace(20, (j) => at(j / 10 - 1, angle + (j / 10 - 1) * 0.5)), 'rgba(235,240,255,.32)', 0.7)
  }

  pen.line([0, -34], [0, 34], WHITE)

  for (let k = 0; k < 7; k++) {
    const level = (k / 7 + time * 0.16) % 1 * 2 - 1

    pen.disc(...at(level, k * 2 + time), 1.4, WHITE)
  }
}
