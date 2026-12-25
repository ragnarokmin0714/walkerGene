import { TAU } from '../core/math'
import { INK, type Board, type Segment } from './board'
import { FLOOR_2, TOP_1, TOP_2, type Side, type Spot } from './data'
import { feetInches, OUTER_1, type Wall } from './walls'

/** 一排尺寸標註 */
export interface Span {
  /** 每一段的分界 */
  marks: readonly number[]
  /** 標註線畫在哪裡 */
  at: number
  isVertical?: boolean
  /** 從哪裡拉延伸線過來；沒給就不拉 */
  from?: number
  /** 總長用大一點的字 */
  isTotal?: boolean
}

/** 太靠近的分界只留一個，免得數字疊在一起 */
const MIN_GAP = 0.7

/** 某一側外牆的每個轉角與每個開口的邊 */
export function edgesOn(walls: readonly Wall[], side: Side): number[] {
  const axis = side === 'S' || side === 'N' ? 0 : 1
  const edges = walls.filter((wall) => wall.side === side).flatMap(({ from, along, length, openings }) => {
    const at = (distance: number) => from[axis] + along[axis] * distance

    return [at(0), at(length), ...openings.flatMap(({ start, width }) => [at(start), at(start + width)])]
  })

  return edges.sort((a, b) => a - b).filter((edge, i, list) => !i || edge - list[i - 1] > MIN_GAP)
}

/** 直的與橫的軸線：位置與代號 */
export const COLUMN_LINES = [
  [0, 'A'], [20, 'B'], [34, 'C'], [43.3, 'D'], [52, 'E'], [67, 'F'], [86, 'G'], [100, 'H'],
] as const
export const ROW_LINES = [[0, '1'], [10, '2'], [41, '3'], [47, '4']] as const

export const OUTER_SPANS: readonly Span[] = [
  { marks: edgesOn(OUTER_1, 'N'), at: 57, from: 47 },
  { marks: [0, 100], at: 59.4, isTotal: true },
  { marks: edgesOn(OUTER_1, 'S'), at: -18, from: -6 },
  { marks: COLUMN_LINES.map(([x]) => x), at: -20.4 },
  { marks: [0, 100], at: -22.8, isTotal: true },
  { marks: edgesOn(OUTER_1, 'W'), at: -4.4, isVertical: true, from: 0 },
  { marks: [-6, 10, 47], at: -6.8, isVertical: true, isTotal: true },
  { marks: edgesOn(OUTER_1, 'E'), at: 104.4, isVertical: true, from: 100 },
  { marks: [-6, 21.5, 37, 47], at: 106.8, isVertical: true, isTotal: true },
  { marks: [-6, 47], at: 109, isVertical: true, isTotal: true },
]

export const INNER_SPANS: readonly Span[] = [
  { marks: [0.5, 19.7], at: 30.2 },
  { marks: [20.4, 43.3, 66.7], at: 24 },
  { marks: [67.4, 86], at: 20.4 },
  { marks: [0.5, 27.3], at: 13.6, isVertical: true },
  { marks: [28, 46.5], at: 13.6, isVertical: true },
  { marks: [2, 22], at: 41.8, isVertical: true },
  { marks: [0.5, 16.8], at: 64.6, isVertical: true },
  { marks: [22.6, 40.6], at: 25.4, isVertical: true },
]

/** 尺寸標註；k 是畫到第幾成 */
export function drawDimension(board: Board, span: Span, k = 1) {
  const { marks, at, isVertical, from, isTotal } = span
  const count = Math.max(1, Math.ceil((marks.length - 1) * k))
  const place = (along: number, away: number): Spot => isVertical ? [away, along] : [along, away]
  const shown = marks.slice(0, count + 1)
  const lines: Segment[] = [[...place(marks[0], at), ...place(marks[count], at)]]
  const style = { color: INK.lime, turn: isVertical ? Math.PI / 2 : 0 }

  if (from !== undefined) {
    for (const mark of shown) lines.push([...place(mark, from), ...place(mark, at + (at > from ? 0.5 : -0.5))])
  }

  board.lines(lines, INK.green, { width: 0.8 })
  board.lines(
    shown.map((mark): Segment => [...place(mark - 0.32, at - 0.32), ...place(mark + 0.32, at + 0.32)]),
    INK.green,
    { width: 1.5 },
  )

  for (let i = 0; i < count; i++) {
    const spot = place((marks[i] + marks[i + 1]) / 2, at + (isVertical ? -0.75 : 0.75))

    board.text(feetInches(marks[i + 1] - marks[i]), ...spot, isTotal ? 0.8 : 0.6, style)
  }
}

/** 圓圈裡寫一個代號 */
export function drawBubble(board: Board, [x, y]: Spot, label: string, color: string = INK.gray, radius = 1.05) {
  board.circle(x, y, radius, color)
  board.text(label, x, y, 1.05, { color: color === INK.gray ? INK.white : color })
}

const centerline = { width: 0.8, dash: [10, 3, 2, 3] }

export function drawColumnLine(board: Board, [x, label]: readonly [number, string]) {
  board.lines([[x, 60.9, x, 43]], INK.dark, centerline)
  drawBubble(board, [x, 62], label)
}

export function drawRowLine(board: Board, [y, label]: readonly [number, string]) {
  board.lines([[-9.2, y, 0, y]], INK.dark, centerline)
  drawBubble(board, [-10.3, y], label)
}

/** 剖面與立面的指示：位置，以及箭頭朝哪邊（一格 90 度） */
export const MARKS = [
  [-14, 31, 0], [-14, 16, 0], [113, 31, 2], [113, 12, 2], [13, 53, 3], [37, 53, 3], [46, -10.4, 1], [56, -8, 1],
  [36, -12.6, 1], [27, 7, 3], [47.4, 24.4, 1], [12, 31.4, 0], [77, 9, 3], [58.6, 25.4, 3], [71, 32.6, 0],
] as const

export function drawMark(board: Board, [x, y, quarter]: readonly [number, number, number]) {
  const isInside = x > 0 && x < 100 && y > 0 && y < 47
  const radius = isInside ? 0.55 : 1.1
  const tip = (turn: number, reach: number): Spot => {
    const angle = quarter / 4 * TAU + turn

    return [x + Math.cos(angle) * radius * reach, y + Math.sin(angle) * radius * reach]
  }

  board.circle(x, y, radius, INK.magenta, 1.2)
  board.trace([tip(0, 1.7), tip(2.3, 1), tip(-2.3, 1)])
  board.ctx.fillStyle = INK.magenta
  board.ctx.fill()
}

/** 圖名；width 是底線多長 */
export function drawTitle(board: Board, [x, y]: Spot, { number, name, width = 40 }: { number: number, name: string, width?: number }) {
  drawBubble(board, [x, y], String(number), INK.magenta, 1.2)
  board.lines([[x + 1.2, y - 0.3, x + width, y - 0.3]], INK.magenta, { width: 1.6 })
  board.text(name, x + 2.2, y + 0.8, 1.35, { align: 'left' })
  board.text('SCALE: 1/4" = 1\'-0"', x + 2.2, y - 1.2, 0.75, { align: 'left' })
}

/** 代替小字的短橫線：遠看像一段文字 */
export function drawFiller(board: Board, [x, y]: Spot, width: number, rows: number, gap = 1.25) {
  const dashes: Segment[] = []

  for (let i = 0; i < rows; i++) {
    const end = x + width * (0.55 + 0.45 * Math.abs(Math.sin(i * 7.3 + x + y)))
    let at = x

    while (at < end) {
      const next = at + 0.6 + 2.2 * Math.abs(Math.sin(at * 5.1 + i * 3.7))

      dashes.push([at, y - i * gap, Math.min(next, end), y - i * gap])
      at = next + 0.5
    }
  }

  board.lines(dashes, '#aab1b8', { width: 0.9 })
}

/** 引線：從圖上拉到旁邊寫一句說明；沒給字就用短橫線代替 */
export function drawLeader(board: Board, [x, y]: Spot, [dx, dy]: Spot, note?: string) {
  const isRight = dx > 0
  const [endX, endY] = [x + dx, y + dy]

  board.lines([[x, y, endX, endY], [endX, endY, endX + (isRight ? 2 : -2), endY]], '#c2c8ce', { width: 0.8 })
  if (note) board.text(note, endX + (isRight ? 2.5 : -2.5), endY, 0.72, { align: isRight ? 'left' : 'right' })
  else drawFiller(board, [isRight ? endX + 2.4 : endX - 11, endY + 0.5], 8.6, 2, 1)
}

const LEVELS = [
  [0, 'FIRST FLOOR'], [TOP_1, 'TOP OF PLATE'], [FLOOR_2, 'SECOND FLOOR'], [TOP_2, 'TOP OF PLATE'], [35, 'RIDGE'],
] as const

/** 立面旁邊的樓層高度 */
export function drawLevels(board: Board, x: number, width: number) {
  const style = { color: INK.lime, align: 'left' } as const

  for (const [z, name] of LEVELS) {
    board.lines([[x, z, x + width, z]], INK.green, { width: 0.9, dash: [8, 3] })
    drawBubble(board, [x + width + 0.8, z], '', INK.green, 0.7)
    board.text(name, x, z + 0.7, 0.62, style)
    board.text(feetInches(z), x, z - 0.7, 0.62, style)
  }

  board.lines([[x + 1, 0, x + 1, 35]], INK.green, { width: 0.9 })
}
