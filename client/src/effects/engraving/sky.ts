import { TAU, wave } from '../core/math'
import { translucent } from '../core/pen'
import { hatch } from './hatch'
import type { Plate } from './hall'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 一朵雲：上緣一圈一圈的弧，底下幾條淡淡的橫線 */
export function drawCloud({ pen, random, ink, paper, gap }: Plate, x: number, y: number, size: number) {
  const { ctx } = pen
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const k = i / 8 * 2 - 1

    return { x: x + k * size, y: y - (1 - k * k) * size * random.range(0.2, 0.42), radius: size * (0.34 - Math.abs(k) * 0.16) }
  })
  const shape = new Path2D()

  for (const puff of puffs) {
    shape.moveTo(puff.x + puff.radius, puff.y)
    shape.arc(puff.x, puff.y, puff.radius, 0, TAU)
  }

  ctx.save()
  ctx.globalAlpha = 0.5
  ctx.strokeStyle = ink
  ctx.lineWidth = 0.9
  for (const puff of puffs) {
    ctx.beginPath()
    ctx.arc(puff.x, puff.y, puff.radius, TAU * 0.52, TAU * 0.96)
    ctx.stroke()
  }
  ctx.fillStyle = paper
  ctx.globalAlpha = 0.85
  ctx.fill(shape)
  ctx.globalAlpha = 0.42
  hatch(ctx, shape, {
    box: [x - size * 1.4, y - size, size * 2.8, size * 1.4], gap: gap * 1.15, color: ink,
    tone: (left, top) => 0.62 * (top - y + size * 0.5) / size + wave(left * 0.05, 3) * 0.12 - 0.1,
  })
  ctx.restore()
}

/** 幾隻鳥繞著大圈慢慢飛，翅膀各拍各的 */
export function createBirds(random: Random) {
  const birds = Array.from({ length: 7 }, () => ({
    turn: random.range(0, TAU), pace: random.range(0.05, 0.09), reach: random.range(46, 104), y: random.range(40, 104), beat: random.range(5, 8), size: random.range(3.4, 6),
  }))

  return (pen: Pen, ink: string, x: number, time: number) => birds.forEach(({ turn, pace, reach, y, beat, size }) => {
    const angle = turn + time * pace
    const [left, top] = [x + Math.cos(angle) * reach, y + Math.sin(angle) * 16]
    const lift = Math.sin(time * beat + turn) * size * 0.55
    const wing = (side: number): Point => [left + side * size, top - lift - size * 0.15]

    pen.ctx.beginPath()
    pen.ctx.moveTo(...wing(-1))
    pen.ctx.quadraticCurveTo(left - size * 0.4, top - size * 0.45, left, top)
    pen.ctx.quadraticCurveTo(left + size * 0.4, top - size * 0.45, ...wing(1))
    pen.ctx.strokeStyle = ink
    pen.ctx.lineWidth = 1.3
    pen.ctx.stroke()
  })
}

/** 天上的星軌：虛線的大弧，一顆四角星沿著它走 */
export function drawArcs(pen: Pen, ink: string, x: number, time: number) {
  const { ctx } = pen
  const arcs = [[x - 40, 250, 236], [x + 60, 280, 290], [x - 150, 230, 190]] as const

  arcs.forEach(([left, top, radius], i) => {
    ctx.setLineDash([5, 4])
    pen.ring(left, top, radius, translucent(ink, 0.4), 0.8, TAU * 0.52, TAU * 0.92)
    ctx.setLineDash([])

    const angle = TAU * (0.54 + 0.36 * ((time * 0.022 + i * 0.37) % 1))
    const [starX, starY, size] = [left + Math.cos(angle) * radius, top + Math.sin(angle) * radius, i ? 3 : 5.5]

    ctx.beginPath()
    for (let k = 0; k < 8; k++) {
      const [turn, far] = [k * TAU / 8, k % 2 ? size * 0.32 : size]

      ctx.lineTo(starX + Math.cos(turn) * far, starY + Math.sin(turn) * far)
    }
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
  })
}
