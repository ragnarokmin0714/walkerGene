import { mix } from '../core/math'
import { INK, type Board, type Segment } from './board'
import { CHIMNEY, COLUMNS, type Gable, type Side, type Spot } from './data'
import { FACING, gablePoints, gablesOn, onGable, ROOF, ROOF_NORMALS, type Facing } from './roof'
import { claddingOf, hasStone, outerOn, type Opening, type Wall } from './walls'

type Pattern = 'batten' | 'lap' | 'shingle'

const SIDING = 'rgba(150,160,170,.42)'
const STONE = 'rgba(200,205,210,.5)'
const SHINGLE = 'rgba(130,138,146,.34)'

/** 用細線畫出外牆板或屋瓦 */
function drawHatch(board: Board, outline: readonly Spot[], pattern: Pattern, color: string) {
  const across = outline.map(([x]) => x)
  const heights = outline.map(([, y]) => y)
  const [left, right] = [Math.min(...across), Math.max(...across)]
  const [low, high] = [Math.min(...heights), Math.max(...heights)]
  const lines: Segment[] = []

  if (pattern === 'batten') {
    for (let x = left + 1.35; x < right; x += 1.35) lines.push([x, low, x, high])
  } else {
    for (let y = low + 0.7; y < high; y += pattern === 'shingle' ? 0.62 : 0.7) lines.push([left, y, right, y])
  }

  board.within(outline, () => board.lines(lines, color, { width: 0.7 }))
}

const boxAt = (left: number, right: number, low: number, high: number): Spot[] =>
  [[left, low], [right, low], [right, high], [left, high]]

/** 從外面看的門窗；left 與 right 是它在立面上的兩邊 */
export function drawFacade(board: Board, opening: Pick<Opening, 'kind' | 'low' | 'high' | 'units'>, [left, right]: Spot) {
  const { kind, low, high, units } = opening
  const color = kind === 'window' ? INK.cyan : INK.yellow
  const outline = boxAt(left, right, low, high)
  const upright = (k: number): Segment => [mix(left, right, k), low, mix(left, right, k), high]
  const level = (y: number): Segment => [left, y, right, y]
  const between = (count: number, make: (k: number) => Segment) =>
    Array.from({ length: Math.max(0, count - 1) }, (_, i) => make((i + 1) / count))

  board.erase(outline)
  board.rect([left - 0.35, low - 0.35, right + 0.35, high + 0.35], INK.dark, { width: 0.8 })
  board.path(outline, color, { width: 1.9, closed: true })

  if (kind === 'garage') {
    board.lines([...between(units, upright), ...between(4, (k) => level(mix(low, high, k)))], color, { width: 1.2 })

    return
  }

  const panels = kind === 'double' ? 2 : Math.max(1, units)
  const bars = between(panels, upright)
  const middle = mix(low, high, kind === 'window' ? 0.62 : 0.45)

  if (kind !== 'slide') bars.push(level(middle))
  board.lines(bars, color, { width: 1.6 })
  if (kind !== 'window') return

  // 窗的上半部還有細的分格
  const mullions = Array.from({ length: panels * 2 }, (_, i): Segment => {
    const x = mix(left, right, (Math.floor(i / 2) + (i % 2 + 1) / 3) / panels)

    return [x, middle, x, high]
  })

  board.lines(mullions, color, { width: 0.9 })
}

function drawWall(board: Board, wall: Wall, { across }: Facing) {
  const at = (distance: number) =>
    across([wall.from[0] + wall.along[0] * distance, wall.from[1] + wall.along[1] * distance])
  const range = (from: number, to: number): Spot => [Math.min(at(from), at(to)), Math.max(at(from), at(to))]
  const [left, right] = range(0, wall.length)
  const outline = boxAt(left, right, wall.base, wall.top)

  board.erase(outline)
  drawHatch(board, outline, claddingOf(wall) === 'batten' ? 'batten' : 'lap', SIDING)

  if (hasStone(wall)) {
    const stone = boxAt(left, right, 0, 2.6)

    board.erase(stone)
    drawHatch(board, stone, 'lap', STONE)
    board.path(stone, INK.gray, { width: 0.8, closed: true })
  }

  board.path(outline, '#cfd4d9', { width: 1.1, closed: true })
  for (const opening of wall.openings) {
    drawFacade(board, opening, range(opening.start, opening.start + opening.width))
  }
}

function drawGable(board: Board, gable: Gable, { across }: Facing) {
  const outline = gablePoints(gable).map(([along, z]): Spot => [across(onGable(gable, along)), z])
  const [x, top] = outline[2]

  board.erase(outline)
  drawHatch(board, outline, gable[6] === 'batten' ? 'batten' : 'lap', SIDING)
  board.path(outline, INK.white, { width: 1.6, closed: true })
  if (!gable[7]) return

  board.rect([x - 0.8, top - 4, x + 0.8, top - 2.2], INK.white)
  drawHatch(board, boxAt(x - 0.8, x + 0.8, top - 4, top - 2.2), 'shingle', INK.white)
}

function drawChimney(board: Board, { across }: Facing) {
  const outline = boxAt(across([CHIMNEY.x0, CHIMNEY.y0]), across([CHIMNEY.x1, CHIMNEY.y1]), 21, CHIMNEY.top)

  board.erase(outline)
  drawHatch(board, outline, 'lap', STONE)
  board.path(outline, INK.white, { width: 1.2, closed: true })
}

function drawColumn(board: Board, x: number) {
  for (const [radius, low, high] of [[0.45, 3, 9.2], [0.85, 0.4, 3]]) {
    const outline = boxAt(x - radius, x + radius, low, high)

    board.erase(outline)
    board.path(outline, INK.white, { closed: true })
  }
}

/** 立面：從外面正對著看的房子，由遠到近一層一層蓋上去 */
export function drawElevation(board: Board, side: Side) {
  const facing = FACING[side]
  const { near, across, out, ground } = facing
  const layers: { near: number, draw: () => void }[] = []

  for (const wall of outerOn(side)) layers.push({ near: near(wall.from), draw: () => drawWall(board, wall, facing) })

  for (const gable of gablesOn(side)) {
    layers.push({ near: near(onGable(gable, 0)) + 0.01, draw: () => drawGable(board, gable, facing) })
  }

  ROOF.forEach((plane, i) => {
    // 背對觀眾的屋頂看不到
    if (ROOF_NORMALS[i][0] * out[0] + ROOF_NORMALS[i][1] * out[1] < 0.05) return

    const outline = plane.map((corner): Spot => [across(corner), corner[2]])

    layers.push({
      near: plane.reduce((total, corner) => total + near(corner), 0) / plane.length,
      draw: () => {
        board.erase(outline)
        drawHatch(board, outline, 'shingle', SHINGLE)
        board.path(outline, INK.red, { width: 1.5, closed: true })
      },
    })
  })

  layers.push({
    near: near([(CHIMNEY.x0 + CHIMNEY.x1) / 2, (CHIMNEY.y0 + CHIMNEY.y1) / 2]),
    draw: () => drawChimney(board, facing),
  })
  for (const spot of COLUMNS) layers.push({ near: near(spot) + 1, draw: () => drawColumn(board, across(spot)) })
  layers.sort((a, b) => a.near - b.near).forEach(({ draw }) => draw())
  board.lines([[ground[0], 0, ground[1], 0]], INK.white, { width: 2.2 })
}
