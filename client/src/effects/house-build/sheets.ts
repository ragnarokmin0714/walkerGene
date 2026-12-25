import { clamp, mix } from '../core/math'
import { INK, type Board, type Segment } from './board'
import { FLOOR_2, OUTLINE_2, ROOMS_2, TOP_1, TOP_2, type Side, type Spot } from './data'
import { drawElevation, drawFacade } from './elevation'
import { FURNITURE_2 } from './furniture'
import {
  COLUMN_LINES, drawBubble, drawDimension, drawFiller, drawLeader, drawLevels, drawTitle, edgesOn, type Span,
} from './notes'
import { drawFirstFloor, drawFurniture, drawOpenings, drawRoom, drawStair, drawWalls } from './plan'
import { CHIMNEY_OUTLINE, ROOF, ROOF_NORMALS, UPPER_PLANES } from './roof'
import { INSIDE_2, OUTER_2 } from './walls'

/** 每張圖紙的大小 */
export const SHEET = { width: 165, height: 117 } as const
/** 六張圖紙的左下角與圖號 */
export const SHEETS: readonly { number: string, at: Spot }[] = [
  { number: 'A-101', at: [-24, -27] }, { number: 'A-102', at: [149, -27] }, { number: 'A-103', at: [322, -27] },
  { number: 'A-201', at: [-24, -151.6] }, { number: 'A-202', at: [149, -151.6] },
  { number: 'A-301', at: [322, -151.6] },
]
/** 二樓平面、屋頂平面與四個立面在圖紙上的原點 */
export const SECOND_FLOOR_AT: Spot = [157, 7.4]
export const ROOF_PLAN_AT: Spot = [345, 8]
export const ELEVATION_AT: Record<Side, Spot> = { S: [-6, -139], N: [-6, -82], E: [172, -82], W: [178, -139] }

const count = <T>(length: number, make: (index: number) => T): T[] => Array.from({ length }, (_, i) => make(i))

/** 沿著折線走到幾成的地方 */
export function along(points: readonly Spot[], share: number): Spot[] {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let left = lengths.reduce((total, length) => total + length, 0) * clamp(share)
  const walked: Spot[] = [points[0]]

  for (let i = 0; i < lengths.length; i++) {
    const [from, to] = [points[i], points[i + 1]]

    if (left < lengths[i] - 1e-9) {
      const k = left / lengths[i]

      walked.push([mix(from[0], to[0], k), mix(from[1], to[1], k)])
      break
    }

    walked.push(to)
    left -= lengths[i]
  }

  return walked
}

/** 圖框與右邊的標題欄；k 是畫到第幾成，畫完才填標題欄 */
export function drawBorder(board: Board, { number, project, k = 1 }: { number: string, project: string, k?: number }) {
  const { width, height } = SHEET
  const frame = (margin: number) => along([
    [margin, margin], [width - margin, margin], [width - margin, height - margin], [margin, height - margin],
    [margin, margin],
  ], k)
  const left = width - 15

  board.path(frame(0), INK.white, { width: 2 })
  board.path(frame(2), INK.white, { width: 1.4 })
  if (k < 1) return

  board.lines([[left, 2, left, height - 2]], INK.white, { width: 1.4 })
  board.lines([14, 26, 36, 48, 58, 70, 82, 98].map((y): Segment => [left, y, width - 2, y]), INK.white)
  drawBubble(board, [left + 6.5, 107], 'N', INK.white, 3.2)
  board.lines([[left + 6.5, 103, left + 6.5, 111.5]], INK.white, { width: 1.6 })

  for (const [i, y] of [62, 74, 87, 52, 40, 30, 19].entries()) {
    drawFiller(board, [left + 1.8, y + 2.6], 9, i % 2 ? 2 : 4, 1.5)
  }

  board.text(project, left + 6.5, 93, 1.05)
  board.text(number, left + 6.5, 8, 3)
}

const SECOND_SPANS: readonly Span[] = [
  { marks: edgesOn(OUTER_2, 'S'), at: -11, from: 0 },
  { marks: [20, 67], at: -13.4, isTotal: true },
  { marks: edgesOn(OUTER_2, 'N'), at: 48, from: 43 },
  { marks: [20, 67], at: 50.4, isTotal: true },
  { marks: [0, 14.5, 22.3, 41], at: 73, isVertical: true, from: 67 },
  { marks: [0, 41], at: 75.4, isVertical: true, isTotal: true },
  { marks: [0, 14.5, 22.3, 41], at: 15, isVertical: true, from: 20 },
]

/** 二樓平面圖；isPlain 是立體場景用的，不畫尺寸與下面的屋頂 */
export function drawSecondFloor(board: Board, isPlain = false) {
  if (!isPlain) {
    for (const plane of ROOF.slice(UPPER_PLANES)) {
      board.path(plane.map(([x, y]): Spot => [x, y]), 'rgba(216,32,60,.7)', { width: 0.9, closed: true })
    }
  }

  FURNITURE_2.forEach((pieces) => drawFurniture(board, pieces))
  drawStair(board)
  // 挑空的客廳畫一個大叉
  board.lines([[20.5, 22.6, 43, 42.6], [20.5, 42.6, 43, 22.6]], INK.dark, { width: 0.8, dash: [8, 5] })
  board.lines([[26, 22.3, 43.3, 22.3]], INK.orange, { width: 2.2 })
  drawWalls(board, OUTLINE_2, INSIDE_2)
  drawOpenings(board, [...OUTER_2, ...INSIDE_2])
  ROOMS_2.forEach((room) => drawRoom(board, room))
  if (!isPlain) SECOND_SPANS.forEach((span) => drawDimension(board, span))
}

export function drawRoofPlan(board: Board) {
  ROOF.forEach((plane, i) => {
    const outline = plane.map(([x, y]): Spot => [x, y])
    const isSideways = Math.abs(ROOF_NORMALS[i][0]) > Math.abs(ROOF_NORMALS[i][1])
    const hatch: Segment[] = []

    for (let at = -20; at < 115; at += 1.1) hatch.push(isSideways ? [at, -10, at, 60] : [-5, at, 105, at])
    board.erase(outline)
    board.within(outline, () => board.lines(hatch, 'rgba(216,32,60,.38)', { width: 0.7 }))
    board.path(outline, INK.red, { width: 1.6, closed: true })
  })

  board.erase(CHIMNEY_OUTLINE)
  board.path(CHIMNEY_OUTLINE, INK.white, { width: 1.6, closed: true })
}

/** 二樓那一側從南切到北，高度都是真的牆與屋頂 */
function drawHouseSection(board: Board) {
  const ridge = TOP_2 + 20.5 * 0.712

  board.rect([0, TOP_1, 41.6, FLOOR_2], INK.white, { width: 1.2 })
  board.lines(count(29, (i): Segment => [1 + i * 1.4, TOP_1, 1 + i * 1.4, FLOOR_2]), INK.gray, { width: 0.8 })
  board.path([[-1.5, TOP_2 - 1.07], [20.5, ridge], [42.5, TOP_2 - 1.07]], INK.white, { width: 2.4 })
  board.path([[0, TOP_2], [41, TOP_2]], INK.white, { width: 1.4 })
  board.lines(count(9, (i): Segment => {
    const y = 3 + i * 4.4

    return [y, TOP_2, y, TOP_2 + Math.min(y, 41 - y) * 0.7]
  }), INK.gray, { width: 0.8 })
}

function drawGarageSection(board: Board) {
  board.path([[-7.5, TOP_1 - 1], [15.5, TOP_1 + 21.5 * 0.69], [38.5, TOP_1 - 1]], INK.white, { width: 2.4 })
  board.lines([[-6, TOP_1, 37, TOP_1]], INK.white, { width: 1.4 })
}

function drawSection(board: Board, part: 'house' | 'garage', hasStairs = false) {
  const isHouse = part === 'house'
  const top = isHouse ? TOP_2 : TOP_1

  for (const y of isHouse ? [0, 14.5, 22.3, 41] : [-6, 21.5, 37]) {
    board.rect([y, 0, y + 0.6, top], INK.white, { width: 1.3 })
  }

  if (isHouse) drawHouseSection(board)
  else drawGarageSection(board)

  if (hasStairs) {
    const steps = count(26, (i): Spot => [30 - Math.floor((i + 1) / 2) * 0.9, Math.floor(i / 2) * 0.84])

    board.path(steps, INK.orange, { width: 1.4 })
  }

  board.lines([[-10, 0, 46, 0]], INK.white, { width: 2.4 })
}

function drawTable(board: Board, [x, y]: Spot, { columns, rows, name }: { columns: number, rows: number, name: string }) {
  const [width, height] = [columns * 5.4, rows * 1.7]

  board.rect([x, y - height, x + width, y], INK.gray, { width: 0.9 })
  board.lines([
    ...count(rows - 1, (i): Segment => [x, y - 1.7 * (i + 1), x + width, y - 1.7 * (i + 1)]),
    ...count(columns - 1, (i): Segment => [x + 5.4 * (i + 1), y, x + 5.4 * (i + 1), y - height]),
  ], INK.dark, { width: 0.7 })
  board.text(name, x + width / 2, y + 1, 0.95)

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      drawFiller(board, [x + 0.7 + column * 5.4, y - 0.9 - row * 1.7], 3.6, 1)
    }
  }
}

/** 正面與背面立面旁邊的說明、樓層高度與軸線 */
export function drawElevationNotes(board: Board, side: 'S' | 'N') {
  drawLevels(board, 106, 12)

  if (side === 'S') {
    drawLeader(board, [30, 29], [-6, 12], 'ASPHALT SHINGLES, TYP.')
    drawLeader(board, [3, 11], [-4, 9], 'LAP SIDING')
    drawLeader(board, [9, 6], [-14, 6])
    drawLeader(board, [62, 24], [9, 14], '6-3/4" PTD. TRIM W/ HEAD CASING, TYP.')
    drawLeader(board, [76.5, 14], [9, 16], 'CEDAR SHAKES IN GABLE')
    drawLeader(board, [95, 16], [5, 9])
  } else {
    drawLeader(board, [70, 30], [6, 10], 'MASONRY CHIMNEY')
    drawLeader(board, [20, 14], [-8, 10])
    drawLeader(board, [45, 26], [-7, 12], 'RIDGE VENT')
  }

  for (const [x, label] of COLUMN_LINES) {
    const at = side === 'S' ? x : 100 - x

    drawBubble(board, [at, -3.4], label, INK.gray, 1)
    board.lines([[at, -2.4, at, 0]], INK.dark, { width: 0.8 })
  }
}

/** 右側與左側立面，以及窗型表 */
function drawSideElevations(board: Board) {
  for (const [side, number, name] of [['E', 1, 'RIGHT ELEVATION (EAST)'], ['W', 2, 'LEFT ELEVATION (WEST)']] as const) {
    const part = board.shift(...ELEVATION_AT[side])

    drawElevation(part, side)
    drawLevels(part, side === 'E' ? 56 : 49, 7)
    drawTitle(part, [0, -7.4], { number, name, width: 30 })
  }

  for (let i = 0; i < 10; i++) {
    const part = board.shift(252 + i % 5 * 9, -52 - Math.floor(i / 5) * 16)

    drawFacade(part, { kind: 'window', low: 0, high: 5 + i % 3, units: 1 + i % 3 }, [0, 3 + i % 3 * 1.5])
    part.text(`TYPE ${'ABCDEFGHJK'[i]}`, 2.4, -2, 0.9)
  }

  const section = board.shift(250, -136)

  drawSection(section, 'garage')
  drawTitle(section, [0, -7.4], { number: 3, name: 'WALL SECTION', width: 24 })
}

function drawSections(board: Board) {
  const parts = [
    { at: [336, -82], part: 'house', name: 'BUILDING SECTION A', width: 30 },
    { at: [336, -139], part: 'garage', name: 'BUILDING SECTION B', width: 30 },
    { at: [414, -139], part: 'house', name: 'STAIR', width: 24 },
    { at: [414, -82], part: 'garage', name: 'GARAGE', width: 24 },
  ] as const

  parts.forEach(({ at: [x, y], part, name, width }, i) => {
    const here = board.shift(x, y)

    drawSection(here, part, name === 'STAIR')
    if (width === 30) drawLevels(here, 48, 8)
    drawTitle(here, [0, -7.4], { number: i + 1, name, width })
  })
}

/** 每張圖紙的內容，順序和 SHEETS 相同；座標都從一樓平面圖的原點算起 */
const CONTENTS: readonly ((board: Board) => void)[] = [
  (board) => {
    drawFirstFloor(board)
    drawTitle(board, [1, -24], { number: 1, name: 'FIRST FLOOR PLAN' })
    drawFiller(board, [-19, 84], 26, 9, 1.4)
    drawFiller(board, [14, 84], 18, 6, 1.4)
    drawTable(board, [85, 84], { columns: 7, rows: 9, name: 'DOOR SCHEDULE' })
    drawLeader(board, [66.6, 53.4], [7, 5])
  },
  (board) => {
    const second = board.shift(...SECOND_FLOOR_AT)
    const section = board.shift(251, -14)

    drawSecondFloor(second)
    drawTitle(second, [20, -20], { number: 2, name: 'SECOND FLOOR PLAN', width: 34 })
    drawTable(board, [254, 85], { columns: 6, rows: 19, name: 'WINDOW SCHEDULE' })
    drawSection(section, 'house', true)
    drawTitle(section, [2, -6], { number: 3, name: 'STAIR SECTION', width: 24 })
  },
  (board) => {
    const roof = board.shift(...ROOF_PLAN_AT)

    drawRoofPlan(roof)
    drawDimension(roof, { marks: [-1.5, 20, 67, 100.9], at: 60, from: 48 })
    drawDimension(roof, { marks: [-7.5, 41, 48.5], at: 106, isVertical: true, from: 100 })
    drawTitle(roof, [0, -20], { number: 4, name: 'ROOF PLAN', width: 34 })
    drawFiller(board, [330, 84], 26, 7, 1.4)
  },
  (board) => {
    for (const [side, number, name] of [['N', 1, 'REAR ELEVATION (NORTH)'], ['S', 2, 'FRONT ELEVATION (SOUTH)']] as const) {
      const part = board.shift(...ELEVATION_AT[side])

      drawElevationNotes(part, side)
      drawElevation(part, side)
      drawTitle(part, [2, -7.4], { number, name, width: 36 })
    }
  },
  drawSideElevations,
  drawSections,
]

/** 完整的一張圖紙 */
export function drawSheet(board: Board, index: number, project: string) {
  const { number, at } = SHEETS[index]

  drawBorder(board.shift(...at), { number, project })
  CONTENTS[index](board)
}
