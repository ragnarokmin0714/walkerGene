import { mix, TAU } from '../core/math'
import { FLOOR, type Plate } from './hall'
import { hatch } from './hatch'
import type { Point } from '../core/types'

/** 一團葉子：一片一片的小弧線，背光的那一邊畫得又密又粗 */
function drawTuft({ pen, random, ink, paper, light }: Plate, [x, y]: Point, radius: number, dark: number) {
  const { ctx } = pen

  pen.disc(x, y, radius, paper)
  ctx.strokeStyle = ink

  for (const isShade of [false, true]) {
    ctx.beginPath()
    for (let i = 0; i < radius * 2.4; i++) {
      const [angle, far] = [random.range(0, TAU), Math.sqrt(random.next()) * radius]
      const [left, top] = [x + Math.cos(angle) * far, y + Math.sin(angle) * far]
      // 背光、靠下面的葉子才進暗的那一筆
      const shade = 0.5 + (top - y) / radius * 0.4 - (left - x) / radius * light * 0.4

      if (isShade !== random.next() < shade * dark) continue

      const size = random.range(1.5, 2.9)
      const from = random.range(-0.5, 0.7) + TAU / 2

      ctx.moveTo(left + Math.cos(from) * size, top + Math.sin(from) * size)
      ctx.arc(left, top, size, from, from + 2.9)
    }
    ctx.lineWidth = isShade ? 1.5 : 0.65
    ctx.stroke()
  }
}

/** 樹幹：兩邊收窄，直直地刻 */
function drawTrunk({ pen, ink, paper, light, gap }: Plate, [x, y]: Point, width: number, height: number) {
  const shape = new Path2D()

  shape.moveTo(x - width / 2, y)
  shape.quadraticCurveTo(x - width * 0.28, y - height * 0.5, x - width * 0.3, y - height)
  shape.lineTo(x + width * 0.3, y - height)
  shape.quadraticCurveTo(x + width * 0.28, y - height * 0.5, x + width / 2, y)
  pen.ctx.fillStyle = paper
  pen.ctx.fill(shape)
  hatch(pen.ctx, shape, {
    box: [x - width / 2, y - height, width, height], gap: gap * 0.8, color: ink, isUpright: true, tone: (at) => 0.62 - (at - x) / width * light * 0.7,
    bend: (_, at) => Math.sin(at * 0.2) * 0.9,
  })
  pen.ctx.strokeStyle = ink
  pen.ctx.lineWidth = 0.9
  pen.ctx.stroke(shape)
}

/** 一棵圓圓的樹：後面的葉子先畫，前面的蓋上去 */
export function drawTree(plate: Plate, x: number, size: number, dark: number) {
  const { random, pen, ink } = plate
  const crown = FLOOR - size * 1.02

  drawTrunk(plate, [x, FLOOR + 2], size * 0.17, size * 0.92)
  for (const side of [-1, 1]) pen.poly([[x, FLOOR - size * 0.52], [x + side * size * 0.17, FLOOR - size * 0.76], [x + side * size * 0.36, FLOOR - size * 0.94]], ink, 2)

  const tufts = Array.from({ length: 24 }, (_, i) => {
    const [angle, far] = [i * 2.4, Math.sqrt((i + 0.5) / 24)]

    return { at: [x + Math.cos(angle) * far * size * 0.52, crown + Math.sin(angle) * far * size * 0.42] as Point, radius: size * random.range(0.13, 0.19) }
  })

  tufts.sort((a, b) => a.at[1] - b.at[1])
  for (const { at, radius } of tufts) drawTuft(plate, at, radius, dark)
}

/** 細細高高的柏樹 */
export function drawCypress(plate: Plate, x: number, height: number) {
  for (let i = 0; i < 9; i++) {
    const k = i / 8

    drawTuft(plate, [x, FLOOR - 4 - height * (1 - k) * 0.94], mix(2.4, 7, Math.sin(k * 2.2)), 1.5)
  }
}

export function drawBushes(plate: Plate, from: number, to: number) {
  for (let x = from; x < to; x += 13) drawTuft(plate, [x + plate.random.range(-3, 3), FLOOR - plate.random.range(3, 9)], plate.random.range(9, 14), 0.95)
}

/** 前景的老樹：從右上角伸進來的樹枝，葉子最黑 */
export function drawBough(plate: Plate, right: number) {
  const { pen, random, ink } = plate
  const limbs: readonly (readonly Point[])[] = [
    [[right + 14, 132], [right - 34, 74], [right - 84, 38], [right - 146, 24]],
    [[right - 30, 78], [right - 60, 78], [right - 96, 92]],
    [[right + 6, 122], [right - 18, 140], [right - 40, 150]],
  ]

  drawTrunk(plate, [right + 6, FLOOR + 4], 46, 190)
  for (const limb of limbs) {
    for (const [x, y] of limb.slice(1)) {
      for (let i = 0; i < 6; i++) drawTuft(plate, [x + random.range(-24, 22), y + random.range(-17, 15)], random.range(9, 15), 1.35)
    }
  }

  // 樹枝最後畫，才不會被葉子切成一段一段
  limbs.forEach((limb, i) => {
    pen.ctx.beginPath()
    pen.curve(limb)
    pen.ctx.strokeStyle = ink
    pen.ctx.lineWidth = i ? 3 : 7
    pen.ctx.stroke()
  })
}

/** 門前的路燈 */
export function drawLamp({ pen, ink, paper }: Plate, x: number) {
  pen.line([x, FLOOR], [x, FLOOR - 58], ink, 2.6)
  pen.box([x - 4, FLOOR - 8, 8, 8], { fill: ink, radius: 1 })
  pen.area([[x - 6, FLOOR - 76], [x + 6, FLOOR - 76], [x + 4, FLOOR - 58], [x - 4, FLOOR - 58]], paper)
  pen.poly([[x - 6, FLOOR - 76], [x + 6, FLOOR - 76], [x + 4, FLOOR - 58], [x - 4, FLOOR - 58], [x - 6, FLOOR - 76]], ink, 1.1)
  pen.line([x, FLOOR - 76], [x, FLOOR - 58], ink, 0.7)
  pen.area([[x - 8, FLOOR - 76], [x, FLOOR - 86], [x + 8, FLOOR - 76]], ink)
  pen.disc(x, FLOOR - 87.5, 1.8, ink)
}
