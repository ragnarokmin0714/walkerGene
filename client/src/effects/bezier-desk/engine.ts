import { TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { BOARD, createHand, listen, START } from './hand'
import type { BezierDeskParams } from './types'
import type { Point } from '../core/types'

/** 寬的時候原始碼在右邊，窄的時候在下面 */
const WIDE = [640, 330] as const
const TALL = [400, 566] as const
const GAP = 12
const LINE = 18
/** 畫板上原本的圖：四個六角形，也就是這座博物館的標誌 */
const HEXAGONS = [[158, 100, PAPER.blue], [236, 145, PAPER.green], [158, 190, PAPER.mint], [236, 235, '#e0a02a']] as const
const HEX = 50

function drawBoard(pen: Pen, curve: readonly Point[]) {
  const { ctx } = pen

  pen.box([0.5, 0.5, BOARD.width - 1, BOARD.height - 1], { fill: PAPER.sheet, stroke: 'rgba(74,68,40,.3)' })
  for (let x = 16; x < BOARD.width; x += 16) for (let y = 16; y < BOARD.height; y += 16) pen.rect(x - 0.6, y - 0.6, 1.2, 1.2, '#cfc9a9')

  for (const [x, y, color] of HEXAGONS) {
    const corners = Array.from({ length: 6 }, (_, i): Point => [x + HEX * Math.cos(i * TAU / 6), y + HEX * Math.sin(i * TAU / 6)])

    pen.area(corners, translucent(color, 0.55))
    pen.poly([...corners, corners[0]], color, 1.2)
  }

  const [a, b, c, d] = curve

  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.bezierCurveTo(...b, ...c, ...d)
  ctx.lineCap = 'round'
  ctx.strokeStyle = PAPER.ink
  ctx.lineWidth = 4.5
  ctx.stroke()
}

/** 把手是圓的、端點是方的，和真的編輯器一樣；座標寫在旁邊 */
function drawHandles(pen: Pen, curve: readonly Point[], held: number) {
  const [a, b, c, d] = curve

  pen.line(a, b, PAPER.magenta, 1.3)
  pen.line(d, c, PAPER.magenta, 1.3)

  curve.forEach(([x, y], i) => {
    const isOn = i === held
    const size = isOn ? 6.5 : 5

    if (isOn) pen.disc(x, y, 14, translucent(PAPER.magenta, 0.2))
    if (i === 0 || i === 3) {
      pen.box([x - size, y - size, size * 2, size * 2], { fill: isOn ? PAPER.magenta : '#fff', stroke: PAPER.magenta, radius: 0, lineWidth: 1.8 })
    } else {
      pen.disc(x, y, size, isOn ? PAPER.magenta : '#fff')
      pen.ring(x, y, size, PAPER.magenta, 1.8)
    }

    if (!isOn) return

    const text = `${Math.round(x)}, ${Math.round(y)}`
    const right = x > BOARD.width - 90

    pen.box([right ? x - 82 : x + 14, y - 24, 68, 18], { fill: PAPER.ink, radius: 2 })
    pen.text(text, right ? x - 48 : x + 48, y - 11, { size: 10, color: '#fff', align: 'center', weight: 700 })
  })
}

function drawCursor(pen: Pen, [x, y]: Point) {
  const arrow: Point[] = [[x, y], [x, y + 17], [x + 4.2, y + 13.2], [x + 9.5, y + 12.7]]

  pen.area(arrow, PAPER.ink)
  pen.poly([...arrow, arrow[0]], PAPER.sheet, 1)
}

/** 原始碼裡的每一行；point 是這一行寫著第幾個控制點 */
function sourceOf(curve: readonly Point[]): readonly { text: string, point?: number }[] {
  const [a, b, c, d] = curve.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`)

  return [
    { text: `<svg viewBox="0 0 ${BOARD.width} ${BOARD.height}">` },
    { text: '  <use href="#hexagons" />' },
    { text: '  <path' },
    { text: `    d="M ${a}`, point: 0 },
    { text: `       C ${b}`, point: 1 },
    { text: `         ${c}`, point: 2 },
    { text: `         ${d}"`, point: 3 },
    { text: '    fill="none"' },
    { text: `    stroke="${PAPER.ink}"` },
    { text: '    stroke-width="4.5" />' },
    { text: '</svg>' },
  ]
}

/** 正在拉的那個控制點，它的座標那一行會亮起來 */
function drawSource(pen: Pen, [x, y, width, height]: readonly [number, number, number, number], curve: readonly Point[], { held, file }: { held: number, file: string }) {
  pen.box([x + 0.5, y + 0.5, width - 1, height - 1], { fill: PAPER.sheet, stroke: 'rgba(74,68,40,.3)' })
  pen.line([x, y + 24], [x + width, y + 24], 'rgba(74,68,40,.2)')
  pen.text(file, x + 10, y + 16, { size: 10, color: PAPER.green, weight: 700 })

  sourceOf(curve).forEach(({ text, point }, i) => {
    const line = y + 45 + i * LINE
    const isOn = point !== undefined && point === held

    if (isOn) {
      pen.rect(x + 1, line - 12.5, width - 2, LINE - 1, translucent(PAPER.magenta, 0.16))
      pen.rect(x + 1, line - 12.5, 3, LINE - 1, PAPER.magenta)
    }

    pen.text(text, x + 12, line, { size: 10.2, color: isOn ? '#8f1874' : point === undefined ? '#5f5b49' : PAPER.ink, weight: isOn ? 800 : 500 })
  })
}

export default defineSketch<BezierDeskParams>(({ ctx, env, params, redraw }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const points = [...START]
  const hand = createHand(points)
  /** 畫面上的一點換成畫板座標；每一格更新 */
  let toBoard = (x: number, y: number): Point => [x, y]
  let isTall = false
  let wasBusy = false
  const drag = listen(ctx.canvas, points, ({ offsetX, offsetY }) => toBoard(offsetX, offsetY), () => redraw())

  return {
    design: (width, height) => {
      isTall = width < height * 1.25

      return isTall ? TALL : WIDE
    },
    dispose: drag.stop,
    frame: (view, dt) => {
      const { speed = 1, file = '' } = params()
      const [width, height] = isTall ? TALL : WIDE
      const isBusy = drag.isBusy(dt)

      toBoard = (x, y) => [x / view.scale - (view.width - width) / 2, y / view.scale - (view.height - height) / 2]
      if (wasBusy && !isBusy) hand.restart([BOARD.width / 2, BOARD.height / 2])
      wasBusy = isBusy
      if (!isBusy) hand.advance(dt * speed)

      const held = isBusy ? drag.held() : hand.held()

      drawBoard(pen, points)
      drawHandles(pen, points, held)
      if (!isBusy && !view.still) drawCursor(pen, hand.cursor())

      drawSource(
        pen,
        isTall ? [0, BOARD.height + GAP, width, height - BOARD.height - GAP] : [BOARD.width + GAP, 0, width - BOARD.width - GAP, height],
        points,
        { held, file },
      )
    },
  }
})
