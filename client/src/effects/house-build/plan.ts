import { TAU } from '../core/math'
import { INK, type Board, type Segment } from './board'
import { COLUMNS, INNER, OUTER, OUTLINE_1, ROOMS_1, type Room, type Spot } from './data'
import { FURNITURE_1, type Piece } from './furniture'
import {
  COLUMN_LINES, drawColumnLine, drawDimension, drawMark, drawRowLine, INNER_SPANS, MARKS, OUTER_SPANS, ROW_LINES,
} from './notes'
import { feetInches, INSIDE_1, inset, onWall, OUTER_1, type Opening, type Wall } from './walls'

/** 牆的內部顏色 */
const FILL = '#4b545e'

/**
 * 牆：先畫一筆寬的淺色，再疊一筆窄的深色，這樣每個轉角自然接得乾淨。
 * grown 是每一面室內牆畫到幾成。
 */
export function drawWalls(
  board: Board, outline: readonly Spot[], inside: readonly Wall[], grown: (index: number) => number = () => 1,
) {
  const { ctx, scale, weight } = board
  const middle = inset(outline, OUTER / 2)

  ctx.lineJoin = 'miter'
  ctx.lineCap = 'butt'

  for (const isFill of [false, true]) {
    const set = (thick: number) => {
      ctx.lineWidth = thick * scale + (isFill ? -1.15 : 1.15) * weight
      ctx.strokeStyle = isFill ? FILL : INK.white

      return thick * scale + (isFill ? -1.15 : 1.15) * weight > 0.2
    }

    if (set(OUTER)) {
      board.trace(middle)
      ctx.stroke()
    }

    if (!set(INNER)) continue

    ctx.beginPath()

    inside.forEach((wall, i) => {
      const k = grown(i)
      const gap = isFill ? 0.6 / scale : 0

      if (k <= 0) return

      const from = onWall(wall, gap, 0)
      const to = onWall(wall, Math.max(gap, wall.length * k - gap), 0)

      ctx.moveTo(board.px(from[0]), board.py(from[1]))
      ctx.lineTo(board.px(to[0]), board.py(to[1]))
    })
    ctx.stroke()
  }
}

/** 門用橢圓、窗用六角形的編號 */
function drawTag(board: Board, [x, y]: Spot, label: string, isWindow: boolean) {
  const color = isWindow ? INK.cyan : INK.yellow

  if (isWindow) {
    const corners = Array.from({ length: 6 }, (_, i): Spot => {
      const angle = i / 6 * TAU + TAU / 12

      return [x + 0.95 * Math.cos(angle), y + 0.95 * Math.sin(angle)]
    })

    board.path(corners, color, { width: 0.9, closed: true })
  } else {
    board.oval(x, y, [1.25, 0.8], color, 0.9)
  }

  board.text(label, x, y, 0.85, { color })
}

/** 一扇門和它掃過的弧線；hinge 是鉸鏈在牆上的位置，direction 是往哪一頭關 */
function drawLeaf(board: Board, wall: Wall, hinge: number, reach: { direction: number, width: number, swing: number }) {
  const { ctx } = board
  const at = onWall(wall, hinge, 0)
  const open = onWall(wall, hinge, reach.swing * reach.width)
  const closed = onWall(wall, hinge + reach.direction * reach.width, 0)
  const from = Math.atan2(-(open[1] - at[1]), open[0] - at[0])
  const to = Math.atan2(-(closed[1] - at[1]), closed[0] - at[0])
  let sweep = to - from

  while (sweep > Math.PI) sweep -= TAU
  while (sweep < -Math.PI) sweep += TAU

  board.lines([[...at, ...open]], INK.yellow, { width: 1.6 })
  ctx.beginPath()
  ctx.arc(board.px(at[0]), board.py(at[1]), reach.width * board.scale, from, to, sweep < 0)
  board.stroke(INK.yellow, 0.9)
}

function drawDoor(board: Board, wall: Wall, { start, width, kind, far, swing, tag }: Opening) {
  const end = start + width

  if (kind === 'double') {
    drawLeaf(board, wall, start, { direction: 1, width: width / 2, swing })
    drawLeaf(board, wall, end, { direction: -1, width: width / 2, swing })
  } else {
    drawLeaf(board, wall, far ? end : start, { direction: far ? -1 : 1, width, swing })
  }

  // 這扇門的正中央已經有別的字
  drawTag(board, onWall(wall, tag === '107' ? start + 0.4 : start + width / 2, -swing * 1.5), tag, false)
}

/** 牆上的開口：先挖開，再依種類畫門窗 */
export function drawOpening(board: Board, wall: Wall, opening: Opening) {
  const { start, width, kind, units, tag } = opening
  const half = wall.thick / 2
  const slack = 0.7 / board.scale
  const end = start + width
  const middle = (start + end) / 2
  const at = (along: number, out: number) => onWall(wall, along, out)
  const across = (from: number, to: number, out: number): Segment => [...at(from, out), ...at(to, out)]
  const frame = [at(start, -half), at(end, -half), at(end, half), at(start, half)]

  board.erase([
    at(start, -half - slack), at(end, -half - slack), at(end, half + slack), at(start, half + slack),
  ])
  board.lines([[...frame[0], ...frame[3]], [...frame[1], ...frame[2]]], INK.white)

  if (kind === 'window') {
    board.path(frame, INK.cyan, { closed: true })
    board.lines([across(start, end, -0.07), across(start, end, 0.07)], INK.cyan)
    drawTag(board, at(middle, 2.3), tag, true)
  } else if (kind === 'slide') {
    const panel = width / units

    for (let i = 0; i < units; i++) {
      board.lines([across(start + panel * i, start + panel * (i + 1), i % 2 ? 0.1 : -0.1)], INK.yellow, { width: 1.8 })
    }

    board.path(frame, INK.yellow, { width: 0.8, closed: true })
    drawTag(board, at(middle, -2.2), tag, false)
  } else if (kind === 'garage') {
    board.lines([across(start, end, 0)], INK.yellow, { width: 1.8 })
    // 門往上收進去的範圍
    board.path([frame[0], at(start, -9), at(end, -9), frame[1]], INK.dark, { width: 0.8, dash: [5, 4] })
    drawTag(board, at(middle, 1.9), tag, false)
  } else if (kind === 'closet') {
    board.lines([across(start, middle + 0.2, 0.08), across(middle - 0.2, end, -0.08)], INK.yellow, { width: 1.5 })
    drawTag(board, at(middle, -1.4), tag, false)
  } else if (kind !== 'gap') {
    drawDoor(board, wall, opening)
  }
}

export function drawOpenings(board: Board, walls: readonly Wall[]) {
  for (const wall of walls) {
    for (const opening of wall.openings) drawOpening(board, wall, opening)
  }
}

export function drawFurniture(board: Board, pieces: readonly Piece[]) {
  const { ctx, scale } = board

  for (const [x0, y0, x1, y1, , , shape] of pieces) {
    const [width, height] = [x1 - x0, y1 - y0]

    if (shape === 'round') {
      board.oval((x0 + x1) / 2, (y0 + y1) / 2, [width / 2, height / 2], INK.gray, 0.8)
    } else if (shape === 'soft') {
      ctx.beginPath()
      ctx.roundRect(board.px(x0), board.py(y1), width * scale, height * scale, Math.min(width, height) * 0.22 * scale)
      board.stroke(INK.gray, 0.8)
    } else if (shape === 'dashed') {
      board.rect([x0, y0, x1, y1], INK.dark, { width: 0.8, dash: [4, 3] })
      board.lines([[x0, y0, x1, y1]], INK.dark, { width: 0.6, dash: [4, 3] })
    } else {
      board.rect([x0, y0, x1, y1], INK.gray, { width: 0.8 })
    }
  }
}

const STEP = 0.86

/** 樓梯：一階一階畫上去，最後補上折斷線與箭頭 */
export function drawStair(board: Board, k = 1) {
  const steps = (count: number, make: (index: number) => Segment) => Array.from({ length: count }, (_, i) => make(i))

  board.lines(steps(Math.ceil(11 * k), (i) => [43.6, 3.4 + i * STEP, 47.6, 3.4 + i * STEP]), INK.orange)

  if (k > 0.5) {
    const upper = steps(Math.ceil(9 * (k - 0.5) * 2), (i): Segment => [48, 3.6 + i * 0.95, 51.8, 3.6 + i * 0.95])

    board.lines(upper, INK.dark, { width: 0.8, dash: [5, 3] })
  }

  if (k < 1) return

  board.path([[43.6, 7.2], [45.2, 8.1], [45.4, 7.1], [45.9, 8.7], [46.1, 7.8], [47.6, 8.6]], INK.orange, { width: 1.2 })
  board.lines([[45.6, 3.8, 45.6, 6.8]], INK.orange)
  board.text('UP', 45.6, 2.7, 0.7)
}

function drawColumns(board: Board) {
  for (const [x, y] of COLUMNS) {
    board.rect([x - 0.85, y - 0.85, x + 0.85, y + 0.85], INK.white)
    board.rect([x - 0.45, y - 0.45, x + 0.45, y + 0.45], INK.white, { width: 1.6 })
  }
}

const eaves = { width: 0.8, dash: [6, 4] }

/** 露台、後門廊、前門廊、車道、柱子：游標先移到哪裡，以及怎麼畫 */
export const PORCHES: readonly (readonly [at: Spot, draw: (board: Board) => void])[] = [
  [[31, 50], (board) => board.rect([20, 43.2, 43, 55], INK.orange)],
  [[55, 48], (board) => {
    board.rect([43, 41.2, 67, 54], INK.orange)
    board.rect([42.2, 40.8, 67.8, 55], INK.dark, eaves)
  }],
  [[43, -3], (board) => {
    board.rect([34, -6, 52, 2], INK.orange)
    board.rect([33.4, -6.6, 52.6, 1.9], INK.dark, eaves)
    board.rect([35.2, -9.6, 41.4, -6], INK.orange)
  }],
  [[80, -10], (board) => board.rect([68, -15.5, 98.4, -6], INK.orange)],
  [[51, -4.6], drawColumns],
]

/** 房間名稱、淨尺寸與天花板高度 */
export function drawRoom(board: Board, [name, x, y, width, depth]: Room) {
  const small = { color: '#c9ced4' }

  board.text(name, x, y, 0.95)
  if (!width || !depth) return

  board.text(`${feetInches(width)} x ${feetInches(depth)}`, x, y - 1.05, 0.62, small)
  if (!/PATIO|PORCH/.test(name)) board.text('10\'-1" CLG', x, y - 1.85, 0.62, small)
}

/** 整張一樓平面圖 */
export function drawFirstFloor(board: Board) {
  PORCHES.forEach(([, draw]) => draw(board))
  FURNITURE_1.forEach((pieces) => drawFurniture(board, pieces))
  drawStair(board)
  drawWalls(board, OUTLINE_1, INSIDE_1)
  drawOpenings(board, [...OUTER_1, ...INSIDE_1])
  ROOMS_1.forEach((room) => drawRoom(board, room))
  INNER_SPANS.forEach((span) => drawDimension(board, span))
  OUTER_SPANS.forEach((span) => drawDimension(board, span))
  COLUMN_LINES.forEach((line) => drawColumnLine(board, line))
  ROW_LINES.forEach((line) => drawRowLine(board, line))
  MARKS.forEach((mark) => drawMark(board, mark))
}
