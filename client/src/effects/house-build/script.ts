import { clamp, mix, smooth } from '../core/math'
import { INK, type Board } from './board'
import { OUTER, OUTLINE_1, ROOMS_1, type Spot } from './data'
import { drawElevation } from './elevation'
import { FURNITURE_1 } from './furniture'
import {
  COLUMN_LINES, drawColumnLine, drawDimension, drawMark, drawRowLine, drawTitle, INNER_SPANS, MARKS, OUTER_SPANS,
  ROW_LINES, type Span,
} from './notes'
import { drawFurniture, drawOpening, drawRoom, drawStair, drawWalls, PORCHES } from './plan'
import { along, drawBorder, drawElevationNotes, ELEVATION_AT, SHEET, SHEETS } from './sheets'
import { feetInches, INSIDE_1, inset, onWall, OUTER_1, type Wall } from './walls'

/** 圖紙上的一個動作：游標從 from 走到 to，邊走邊畫 */
interface Step {
  from: Spot
  to: Spot
  /** 佔這一段多少時間 */
  weight?: number
  /** 前幾成的時間花在把游標移過去 */
  travel?: number
  draw?: (board: Board, k: number) => void
}

interface Timing {
  start: number
  seconds: number
  travel: number
}

type TimedStep = Step & Timing

/** 同一種動作連續做，例如畫完所有的門窗 */
interface Phase<T extends Step = Step> {
  start: number
  end: number
  steps: readonly (T & Timing)[]
}

/** 把一段時間依比重分給每個動作 */
function phase<T extends Step>([start, end]: Spot, steps: readonly T[], travel = 0.5): Phase<T> {
  const total = steps.reduce((sum, { weight = 1 }) => sum + weight, 0)
  let at = start

  return {
    start,
    end,
    steps: steps.map((step) => {
      const seconds = (end - start) * (step.weight ?? 1) / total
      const timed = { travel, ...step, start: at, seconds }

      at += seconds

      return timed
    }),
  }
}

/** 每次都挑最近的下一個，游標才不會來回亂跳 */
function tour<T extends Step>(steps: readonly T[]): T[] {
  const [first, ...rest] = steps
  const ordered = [first]

  while (rest.length) {
    const [x, y] = ordered[ordered.length - 1].to
    const distances = rest.map(({ from }) => Math.hypot(from[0] - x, from[1] - y))

    ordered.push(...rest.splice(distances.indexOf(Math.min(...distances)), 1))
  }

  return ordered
}

const stamp = (at: Spot, draw?: Step['draw']): Step => ({ from: at, to: at, draw })

const openings = (walls: readonly Wall[]): Step[] => walls.flatMap((wall) => wall.openings.map((opening) =>
  stamp(onWall(wall, opening.start + opening.width / 2, 0), (board) => drawOpening(board, wall, opening))))

const dimensions = (spans: readonly Span[], isGrowing: boolean): Step[] => spans.map((span) => {
  const { marks, at, isVertical } = span
  const place = (mark: number): Spot => isVertical ? [at, mark] : [mark, at]

  return {
    from: place(marks[0]),
    to: place(marks[marks.length - 1]),
    weight: isGrowing ? marks.length + 3 : 1,
    draw: (board, k) => drawDimension(board, span, isGrowing ? k : 1),
  }
})

/** 從這個轉角開始繞外牆一圈 */
const FIRST_CORNER = 5
const loop = (outline: readonly Spot[]) => [...outline.slice(FIRST_CORNER), ...outline.slice(0, FIRST_CORNER + 1)]
const OUTSIDE = loop(OUTLINE_1)
const OFFSET = loop(inset(OUTLINE_1, OUTER))
const BORDER_START = SHEETS[0].at
const BORDER: readonly Spot[] = [
  BORDER_START, [BORDER_START[0] + SHEET.width, BORDER_START[1]],
  [BORDER_START[0] + SHEET.width, BORDER_START[1] + SHEET.height],
  [BORDER_START[0], BORDER_START[1] + SHEET.height], BORDER_START,
]

const outlinePhase = phase([-0.12, 1.85], OUTSIDE.slice(1).map((to, i) => {
  const from = OUTSIDE[i]

  return { from, to, weight: 5 + Math.hypot(to[0] - from[0], to[1] - from[1]) }
}), 0)
const offsetPhase = phase([1.85, 2.4], [{ ...stamp(OFFSET[0]), travel: 0 }])
const wallPhase = phase([2.4, 4.1], tour(INSIDE_1.map((wall) => ({
  from: onWall(wall, 0, 0), to: onWall(wall, wall.length, 0), weight: 4 + wall.length * 0.35, wall,
}))), 0.4)
const borderPhase = phase([12.75, 13.35], [{ ...stamp(BORDER_START), travel: 0.15 }])

/** 牆以外的東西；後面的陣列順序是蓋上去的順序，不是時間順序 */
const openingPhase = phase([4.1, 6.2], [...tour(openings(OUTER_1)), ...tour(openings(INSIDE_1))], 0.55)
const trimPhase = phase([6.2, 6.5], [stamp([58, 12]), stamp([47, 9])])
const stairPhase = phase([6.5, 6.95], [{ from: [45.6, 3], to: [45.6, 12.6], draw: drawStair }], 0.2)
const furniturePhase = phase([6.95, 8.65], tour(FURNITURE_1.map((pieces) => {
  const [x0, y0, x1, y1] = pieces[0]

  return stamp([(x0 + x1) / 2, (y0 + y1) / 2], (board) => drawFurniture(board, pieces))
})))
const porchPhase = phase([8.65, 9.1], PORCHES.map(([at, draw]) => stamp(at, draw)))
const roomPhase = phase([9.1, 9.95], tour(ROOMS_1.map((room) =>
  stamp([room[1], room[2]], (board) => drawRoom(board, room)))))
const innerSpanPhase = phase([9.95, 10.35], dimensions(INNER_SPANS, false), 0.4)
const outerSpanPhase = phase([10.35, 11.45], dimensions(OUTER_SPANS, true), 0.3)
const linePhase = phase([11.45, 12.35], [
  ...COLUMN_LINES.map((line) => stamp([line[0], 62], (board) => drawColumnLine(board, line))),
  ...ROW_LINES.map((line) => stamp([-10.3, line[0]], (board) => drawRowLine(board, line))),
  ...tour(MARKS.map((mark) => stamp([mark[0], mark[1]], (board) => drawMark(board, mark)))),
])
const titlePhase = phase([12.35, 12.75], [{
  from: [1, -24],
  to: [41, -24],
  draw: (board, k) =>
    drawTitle(board, [1, -24], { number: 1, name: 'FIRST FLOOR PLAN', width: Math.max(3, 40 * k) }),
}])

const PHASES: readonly Phase[] = [
  outlinePhase, offsetPhase, wallPhase, openingPhase, trimPhase, stairPhase, furniturePhase, porchPhase, roomPhase,
  innerSpanPhase, outerSpanPhase, linePhase, titlePhase, borderPhase,
]
const BELOW_WALLS = [porchPhase, furniturePhase, stairPhase]
const ABOVE_WALLS = [openingPhase, roomPhase, innerSpanPhase, outerSpanPhase, linePhase, titlePhase]

/** 正面立面從左到右掃出來的時間 */
const ELEVATION_SWEEP: Spot = [13.5, 14.6]

/** 六張圖紙從左到右掃出來的時間 */
export const SHEET_SWEEP: Spot = [14.75, 15.95]

/** 這個動作畫到幾成 */
const progress = ({ start, seconds, travel }: TimedStep, time: number): number =>
  clamp(((time - start) / seconds - travel) / (1 - travel))

const stepAt = (steps: readonly TimedStep[], time: number): number =>
  Math.max(0, steps.findLastIndex(({ start }) => time >= start))

/** 十字游標的位置，以及旁邊顯示的長度 */
export interface Pen {
  at: Spot
  note: string
}

const glide = (from: Spot, to: Spot, k: number): Spot => [mix(from[0], to[0], k), mix(from[1], to[1], k)]

/** 平面圖畫完之後，游標掃過立面，再掃過所有圖紙 */
function sweepingPen(time: number): Spot {
  const [x, y] = ELEVATION_AT.S
  const [from, to]: Spot[] = [[x - 4, y + 12], [x + 106, y + 20]]
  const [left, right]: Spot[] = [[SHEETS[0].at[0] - 6, -30.5], [SHEETS[2].at[0] + SHEET.width + 4, -33]]
  const share = (start: number, end: number) => clamp((time - start) / (end - start))

  if (time < ELEVATION_SWEEP[0]) return glide(BORDER_START, from, smooth(share(borderPhase.end, ELEVATION_SWEEP[0])))

  if (time < ELEVATION_SWEEP[1]) {
    const k = share(...ELEVATION_SWEEP)
    const [penX, penY] = glide(from, to, k)

    return [penX, penY + 5 * Math.sin(k * 9)]
  }

  if (time < SHEET_SWEEP[0]) return glide(to, left, smooth(share(ELEVATION_SWEEP[1], SHEET_SWEEP[0])))

  return glide(left, right, smooth(share(...SHEET_SWEEP)))
}

export function planPen(time: number): Pen {
  if (time >= borderPhase.end) return { at: sweepingPen(time), note: '' }

  const index = Math.max(0, PHASES.findLastIndex(({ start }) => time >= start))
  const current = PHASES[index]
  const at = stepAt(current.steps, time)
  const step = current.steps[at]
  const { from, to, travel, start, seconds } = step
  const before = at ? current.steps[at - 1].to : PHASES[index - 1]?.steps.at(-1)?.to ?? from
  const k = clamp((time - start) / seconds)

  if (k < travel) return { at: glide(before, from, smooth(k / travel)), note: '' }

  const drawn = (k - travel) / (1 - travel)

  if (current === offsetPhase) return { at: along(OFFSET, drawn).at(-1) ?? from, note: '' }

  if (current === borderPhase) return { at: along(BORDER, drawn).at(-1) ?? from, note: '' }

  const isMeasured = current === outlinePhase || current === wallPhase

  return {
    at: glide(from, to, drawn),
    note: isMeasured ? feetInches(Math.hypot(to[0] - from[0], to[1] - from[1]) * drawn) : '',
  }
}

function drawOutline(board: Board, time: number) {
  const { steps } = outlinePhase
  const index = stepAt(steps, time)
  const { from, to, start, seconds } = steps[index]

  board.path(
    [...OUTSIDE.slice(0, index + 1), glide(from, to, clamp((time - start) / seconds))],
    INK.white,
    { width: 1.3 },
  )

  if (time <= offsetPhase.start) return

  const k = (time - offsetPhase.start) / (offsetPhase.end - offsetPhase.start)

  board.path(along(OFFSET, k), INK.white, { width: 1.3 })
}

function drawSteps(board: Board, { steps }: Phase, time: number) {
  for (const step of steps) {
    const k = progress(step, time)

    if (time >= step.start && k > 0) step.draw?.(board, k)
  }
}

/** 畫到這個時間點的圖；project 寫在圖框上 */
export function drawPlan(board: Board, time: number, project: string) {
  if (time < offsetPhase.end) {
    drawOutline(board, time)

    return
  }

  const grown = new Map(wallPhase.steps.map((step) => [step.wall, progress(step, time)]))

  BELOW_WALLS.forEach((part) => drawSteps(board, part, time))
  drawWalls(board, OUTLINE_1, INSIDE_1, (i) => grown.get(INSIDE_1[i]) ?? 0)
  ABOVE_WALLS.forEach((part) => drawSteps(board, part, time))

  if (time >= borderPhase.start) {
    const k = progress(borderPhase.steps[0], time)

    if (k > 0) drawBorder(board.shift(...BORDER_START), { number: SHEETS[0].number, project, k })
  }

  if (time >= ELEVATION_SWEEP[0]) drawFrontElevation(board, time)
}

/** 立面只露出游標已經掃過的部分 */
function drawFrontElevation(board: Board, time: number) {
  const { ctx } = board
  const right = time > ELEVATION_SWEEP[1] ? Infinity : board.px(planPen(time).at[0])

  ctx.save()
  ctx.beginPath()
  ctx.rect(-1, -1, Math.min(right, 1e5) + 1, 1e5)
  ctx.clip()

  const elevation = board.shift(...ELEVATION_AT.S)

  drawElevationNotes(elevation, 'S')
  drawElevation(elevation, 'S')
  ctx.restore()
}
