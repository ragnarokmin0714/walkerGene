import { COAL, GROUND, HAND, HEIGHT, UMBRELLA, WIDTH } from './place'
import type { Random } from '../core/random'

type Pen = CanvasRenderingContext2D

/** 地面、長椅和坐著的人；都不會動，所以只畫一次 */
export function paintGround(ctx: Pen, random: Random) {
  ctx.fillStyle = COAL
  ctx.beginPath()
  ctx.moveTo(0, HEIGHT)
  for (let x = 0; x <= WIDTH; x += 5) ctx.lineTo(x, GROUND + random.range(-2.6, 1.4))
  ctx.lineTo(WIDTH, HEIGHT)
  ctx.fill()
  // 草
  ctx.strokeStyle = COAL
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let i = 0; i < 150; i++) {
    const x = random.range(0, WIDTH)

    ctx.moveTo(x, GROUND + 2)
    ctx.quadraticCurveTo(x, GROUND - 5, x + random.range(-6, 6), GROUND - random.range(4, 13))
  }
  ctx.stroke()
}

export function paintBench(ctx: Pen) {
  ctx.fillStyle = COAL
  for (const [x, y, width, height] of [[56, 352, 392, 17], [56, 376, 392, 17], [70, 440, 364, 11]]) {
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, 2)
    ctx.fill()
  }
  for (const x of [112, 378]) {
    ctx.fillRect(x, 350, 13, GROUND - 348)
    ctx.beginPath()
    ctx.moveTo(x + 2, 446)
    ctx.lineTo(x - 22, GROUND + 2)
    ctx.lineTo(x - 10, GROUND + 2)
    ctx.lineTo(x + 13, 446)
    ctx.fill()
  }
}

/** 坐在長椅上的背影：長頭髮、大衣，椅子下面看得到小腿 */
export function paintSitter(ctx: Pen) {
  ctx.fillStyle = COAL
  ctx.beginPath()
  ctx.moveTo(226, 282)
  ctx.bezierCurveTo(248, 281, 257, 298, 256, 318)
  ctx.bezierCurveTo(256, 334, 262, 342, 276, 350)
  ctx.bezierCurveTo(290, 360, 289, 400, 291, 452)
  ctx.lineTo(166, 452)
  ctx.bezierCurveTo(166, 400, 166, 362, 180, 351)
  ctx.bezierCurveTo(194, 342, 199, 334, 198, 318)
  ctx.bezierCurveTo(197, 298, 205, 283, 226, 282)
  ctx.fill()
  // 往上舉、握著傘的手臂
  ctx.strokeStyle = COAL
  ctx.lineCap = 'round'
  ctx.lineWidth = 15
  ctx.beginPath()
  ctx.moveTo(272, 362)
  ctx.quadraticCurveTo(290, 396, HAND[0] + 3, HAND[1] + 4)
  ctx.stroke()
  for (const [x, toe] of [[206, -9], [250, 9]]) {
    ctx.lineWidth = 17
    ctx.beginPath()
    ctx.moveTo(x, 446)
    ctx.lineTo(x + toe * 0.3, GROUND - 6)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(x + toe, GROUND - 2, 15, 6.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** 傘；lean 是歪多少。座標以握傘的手為原點 */
export function paintUmbrella(ctx: Pen, lean: number) {
  const { reach, half, tall } = UMBRELLA
  const rim = -reach + tall
  const ribs = 6

  ctx.save()
  ctx.translate(HAND[0], HAND[1])
  ctx.rotate(lean)
  ctx.strokeStyle = COAL
  ctx.fillStyle = COAL
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, 14)
  ctx.lineTo(0, -reach - 9)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-half, rim)
  ctx.bezierCurveTo(-half * 0.86, rim - tall * 0.95, -half * 0.36, -reach, 0, -reach)
  ctx.bezierCurveTo(half * 0.36, -reach, half * 0.86, rim - tall * 0.95, half, rim)
  // 傘緣一格一格往上彎
  for (let i = ribs; i > 0; i--) {
    const [from, to] = [half * (i / ribs * 2 - 1), half * ((i - 1) / ribs * 2 - 1)]

    ctx.quadraticCurveTo((from + to) / 2, rim - 11, to, rim)
  }
  ctx.fill()
  ctx.restore()
}
