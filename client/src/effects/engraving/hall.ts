import { mix, TAU } from '../core/math'
import { hatch, type Tone } from './hatch'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'

export interface Plate {
  pen: Pen
  random: Random
  ink: string
  paper: string
  /** 光從哪一邊來，-1 到 1 */
  light: number
  /** 刻線隔多遠 */
  gap: number
}

type Box = readonly [x: number, y: number, width: number, height: number]

/** 講堂的正中央與地面；底下的數字都從這裡算 */
export const [MIDDLE, FLOOR] = [0, 300]

const [COLUMNS, PORTICO] = [8, 232]
const LEVEL = { columns: 186, beam: 166, roof: 132, drum: 150 }
const DOME = { width: 172, top: 49, base: 112 }

const shapeOf = ([x, y, width, height]: Box) => {
  const shape = new Path2D()

  shape.rect(x, y, width, height)

  return shape
}

/** 圓柱的明暗：迎光的那一面亮，轉過去就暗，最邊邊又有一點反光 */
const roundness = (k: number, light: number) => {
  const turned = k - light * 0.55

  return 0.16 + 0.75 * Math.min(1, Math.abs(turned)) ** 1.5 - 0.2 * Math.max(0, Math.abs(k) - 0.8)
}

/** 一塊石牆：先塗紙的顏色擋住後面，再刻橫線，描邊 */
function block({ pen, ink, paper, gap }: Plate, box: Box, dark: number | Tone, line = 0.8) {
  const shape = shapeOf(box)

  pen.rect(...box, paper)
  hatch(pen.ctx, shape, { box, gap, color: ink, tone: typeof dark === 'number' ? () => dark : dark })
  if (line) pen.box(box, { stroke: ink, lineWidth: line, radius: 0 })
}

/** 石塊的縫 */
function drawJoints({ pen, random, ink }: Plate, [x, y, width, height]: Box, size: readonly [number, number]) {
  pen.ctx.globalAlpha *= 0.55
  for (let row = 0; row * size[1] < height; row++) {
    const top = y + row * size[1]

    pen.line([x, top], [x + width, top], ink, 0.5)
    for (let left = x + (row % 2 ? size[0] / 2 : 0); left < x + width; left += size[0]) {
      if (random.next() < 0.8) pen.line([left, top], [left, Math.min(y + height, top + size[1])], ink, 0.5)
    }
  }
  pen.ctx.globalAlpha /= 0.55
}

function drawWindow({ pen, ink, paper }: Plate, [x, y, width, height]: Box) {
  pen.rect(x - 2.5, y - 3.5, width + 5, height + 5, paper)
  pen.box([x - 2.5, y - 3.5, width + 5, height + 5], { stroke: ink, lineWidth: 0.7, radius: 0 })
  pen.rect(x, y, width, height, ink)
  for (let i = 1; i < 3; i++) pen.line([x + width * i / 3, y], [x + width * i / 3, y + height], paper, 0.7)
  for (let i = 1; i < 5; i++) pen.line([x, y + height * i / 5], [x + width, y + height * i / 5], paper, 0.7)
}

/** 圓頂：一圈一圈的緯線往下彎，經線愈靠邊愈擠 */
function drawDome(plate: Plate) {
  const { pen, ink, paper, light, gap } = plate
  const { width, top, base } = DOME
  const [half, tall] = [width / 2, base - top]
  const shape = new Path2D()

  shape.ellipse(MIDDLE, base, half, tall, 0, TAU / 2, TAU)
  shape.closePath()
  pen.ctx.fillStyle = paper
  pen.ctx.fill(shape)

  const box: Box = [MIDDLE - half, top - 4, width, tall + 4]
  const spread = (y: number) => Math.sqrt(Math.max(0.001, 1 - ((base - y) / tall) ** 2)) * half

  hatch(pen.ctx, shape, {
    box, gap: gap * 0.95, color: ink, tone: (x, y) => roundness((x - MIDDLE) / spread(y), light) * mix(0.7, 1.1, (y - top) / tall),
    bend: (x) => (1 - (x / half) ** 2) * 5,
  })
  pen.ctx.save()
  pen.ctx.clip(shape)
  for (let i = -6; i <= 6; i++) {
    const k = Math.sin(i / 6.6 * TAU / 4)

    pen.ctx.beginPath()
    pen.ctx.ellipse(MIDDLE, base, Math.abs(k) * half, tall, 0, k < 0 ? TAU / 2 : TAU * 0.75, k < 0 ? TAU * 0.75 : TAU)
    pen.ctx.strokeStyle = ink
    pen.ctx.lineWidth = 0.7
    pen.ctx.stroke()
  }
  pen.ctx.restore()
  pen.ctx.strokeStyle = ink
  pen.ctx.lineWidth = 1.2
  pen.ctx.stroke(shape)
}

/** 圓頂上的小亭子，和托住圓頂的那一圈鼓座 */
function drawDrum(plate: Plate) {
  const { pen, ink, light } = plate
  const { top, base } = DOME
  const round = (half: number): Tone => (x) => roundness((x - MIDDLE) / half, light)

  block(plate, [MIDDLE - 96, base, 192, 8], round(96), 1)
  block(plate, [MIDDLE - 90, base + 8, 180, LEVEL.drum - base], round(90), 1)
  for (let i = 0; i < 9; i++) {
    const x = MIDDLE + Math.sin((i - 4) / 4.6 * TAU / 4) * 84

    pen.rect(x - 3.4 * Math.cos((i - 4) / 4.6 * TAU / 4), base + 14, 6.8 * Math.cos((i - 4) / 4.6 * TAU / 4), 15, ink)
  }
  block(plate, [MIDDLE - 13, top - 19, 26, 21], round(13), 0.9)
  for (const x of [-7, 0, 7]) pen.rect(MIDDLE + x - 1.6, top - 15, 3.2, 14, ink)
  block(plate, [MIDDLE - 16, top - 22, 32, 4], 0.4, 0.8)
  pen.area([[MIDDLE - 13, top - 22], [MIDDLE, top - 34], [MIDDLE + 13, top - 22]], ink)
  pen.line([MIDDLE, top - 34], [MIDDLE, top - 44], ink, 1.2)
  pen.disc(MIDDLE, top - 45, 1.8, ink)
}

/** 三角形的山牆，中間一個圓窗 */
function drawPediment(plate: Plate) {
  const { pen, ink, paper, gap } = plate
  const [half, top, base] = [PORTICO / 2 + 6, LEVEL.roof, LEVEL.beam]
  const shape = new Path2D(`M${MIDDLE - half} ${base}L${MIDDLE} ${top}L${MIDDLE + half} ${base}Z`)
  const inner = new Path2D(`M${MIDDLE - half + 26} ${base - 3}L${MIDDLE} ${top + 8}L${MIDDLE + half - 26} ${base - 3}Z`)

  pen.ctx.fillStyle = paper
  pen.ctx.fill(shape)
  hatch(pen.ctx, inner, { box: [MIDDLE - half, top, half * 2, base - top], gap: gap * 0.9, color: ink, tone: (_, y) => mix(0.85, 0.45, (y - top) / (base - top)) })
  pen.ctx.strokeStyle = ink
  pen.ctx.lineWidth = 1.2
  pen.ctx.stroke(shape)
  pen.ctx.lineWidth = 0.7
  pen.ctx.stroke(inner)
  pen.disc(MIDDLE, base - 13, 6.5, paper)
  pen.ring(MIDDLE, base - 13, 6.5, ink, 1)
  pen.disc(MIDDLE, base - 13, 3.6, ink)
}

/** 一根柱子：直的刻線順著圓柱走，上下各有柱頭與柱腳 */
function drawColumn(plate: Plate, x: number) {
  const { pen, ink, paper, light, gap } = plate
  const [top, bottom, half] = [LEVEL.columns, FLOOR - 14, 7]
  const box: Box = [x - half, top, half * 2, bottom - top]

  pen.rect(...box, paper)
  hatch(pen.ctx, shapeOf(box), { box, gap: Math.max(1.6, gap * 0.75), color: ink, isUpright: true, tone: (at) => roundness((at - x) / half, light) })
  pen.line([x - half, top], [x - half, bottom], ink, 0.8)
  pen.line([x + half, top], [x + half, bottom], ink, 0.8)
  block(plate, [x - half - 3, top - 3, half * 2 + 6, 4], 0.3)
  block(plate, [x - half - 2, bottom - 3, half * 2 + 4, 4], 0.35)
  pen.ring(x - half, top + 2.5, 2.2, ink, 0.9)
  pen.ring(x + half, top + 2.5, 2.2, ink, 0.9)
}

/** 兩邊的側翼：一排窗戶，離光遠的那一邊比較暗 */
function drawWing(plate: Plate, side: -1 | 1) {
  const { pen, ink, light } = plate
  const [near, far, top] = [MIDDLE + side * (PORTICO / 2 - 4), MIDDLE + side * 236, 182]
  const box: Box = [Math.min(near, far), top, Math.abs(far - near), FLOOR - top]
  const dark = 0.26 - side * light * 0.2

  block(plate, box, (x) => dark + 0.12 * Math.abs(x - near) / 120, 1)
  drawJoints(plate, box, [19, 8])
  block(plate, [box[0] - 4, top - 8, box[2] + 8, 8], 0.35, 1)
  for (let x = box[0]; x < box[0] + box[2]; x += 5) pen.rect(x, top - 3, 2.4, 3, ink)
  for (const [y, height] of [[196, 30], [246, 36]]) {
    for (let i = 0; i < 4; i++) drawWindow(plate, [near + side * (15 + i * 27) - 6.5, y, 13, height])
  }
}

/** 門廊的深處：最暗的地方，隱約看得到高高的窗 */
function drawPorch(plate: Plate) {
  const { pen, ink, paper } = plate
  const [left, top] = [MIDDLE - PORTICO / 2, LEVEL.columns - 2]

  pen.rect(left, top, PORTICO, FLOOR - top, paper)
  hatch(pen.ctx, shapeOf([left, top, PORTICO, FLOOR - top]), {
    box: [left, top, PORTICO, FLOOR - top], gap: 2.2, color: ink, tone: (_, y) => mix(1.05, 0.72, (y - top) / (FLOOR - top)),
  })
  for (let i = 0; i < COLUMNS - 1; i++) {
    const x = left + (i + 1) * PORTICO / COLUMNS

    drawWindow(plate, [x - 5.5, 204, 11, i === 3 ? 82 : 60])
  }
  pen.rect(left, top, PORTICO, 5, ink)
}

/** 整座講堂，由後往前畫 */
export function drawHall(plate: Plate) {
  const { pen, ink } = plate

  drawDome(plate)
  drawDrum(plate)
  drawWing(plate, -1)
  drawWing(plate, 1)
  drawPediment(plate)
  drawPorch(plate)
  block(plate, [MIDDLE - PORTICO / 2 - 8, LEVEL.beam, PORTICO + 16, 7], 0.2, 1)
  block(plate, [MIDDLE - PORTICO / 2 - 3, LEVEL.beam + 7, PORTICO + 6, 11], 0.38, 1)
  for (let x = MIDDLE - PORTICO / 2; x < MIDDLE + PORTICO / 2; x += 5.2) pen.rect(x, LEVEL.beam + 14, 2.6, 4, ink)
  for (let i = 0; i < COLUMNS; i++) drawColumn(plate, MIDDLE - PORTICO / 2 + (i + 0.5) * PORTICO / COLUMNS)
  for (let i = 0; i < 4; i++) block(plate, [MIDDLE - PORTICO / 2 - 4 - i * 5, FLOOR - 13 + i * 3.6, PORTICO + 8 + i * 10, 3.6], 0.12 + i * 0.06, 0.8)
}
