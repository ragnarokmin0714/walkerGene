import { clamp, ease, mix, perFrame } from '../core/math'
import { TONE, type ReadoutPen } from '../core/readout'
import type { FitModel } from './model'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

/** 畫布上的位置，加上離眼睛多遠 */
type Spot = readonly [x: number, y: number, depth: number]
type Range = readonly [low: number, high: number]
/** 把曲面放進畫面：平移多少、放大幾倍 */
type Frame = readonly [x: number, y: number, scale: number]

/** 曲面切成幾格來畫；資料本身是 9 × 7 */
const MESH = { across: 26, along: 16 }
const DATA = { across: 8, along: 6 }
/** 曲面要放進的範圍 */
const FIT = { x: 167, y: 82, width: 322, height: 122 }
const TURN = { middle: -0.62, sway: 0.24, pace: 0.22 }
const EYE = 2.9
/** 由低到高的顏色：深藍、藍、青綠、黃綠、金 */
const HEIGHTS = [
  [0, 28, 60, 190], [0.28, 30, 130, 225], [0.5, 40, 190, 190], [0.72, 170, 205, 110], [1, 255, 200, 50],
] as const
const INK = '#0b1a30'
const [FOLLOW, FRAME] = [perFrame(0.1), perFrame(0.08)]

/** 通過每一個點的平滑曲線（Catmull–Rom） */
function spline(values: readonly number[], at: number): number {
  const i = clamp(Math.floor(at), 0, values.length - 2)
  const f = at - i
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => values[clamp(i + k, 0, values.length - 1)])

  return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
}

function heightColor(level: number, light: number): string {
  let i = 0

  while (i < HEIGHTS.length - 2 && level > HEIGHTS[i + 1][0]) i++

  const [from, to] = [HEIGHTS[i], HEIGHTS[i + 1]]
  const k = clamp((level - from[0]) / (to[0] - from[0]))
  const channels = ([1, 2, 3] as const).map((c) => mix(from[c], to[c], k) * light)

  return `rgb(${channels.join(',')})`
}

const bounds = (values: readonly number[]): Range => [Math.min(...values), Math.max(...values)]
const count = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i)

/** 會轉動的立體曲面；形狀、高低範圍和取景都慢慢跟上新的結果 */
export function createSurface(pen: ReadoutPen) {
  let shown: number[][] | null = null
  let range: Range | null = null
  let frame: Frame | null = null

  const follow = ({ surface }: FitModel, still: boolean, dt: number) => {
    const towards = (from: number, to: number) => still ? to : ease(from, to, dt, FOLLOW)
    const before = shown ?? surface

    shown = surface.map((row, i) => row.map((value, j) => towards(before[i][j], value)))

    const [low, high] = bounds(shown.flat())

    range = range ? [towards(range[0], low), towards(range[1], high)] : [low, high]

    return { heights: shown, range }
  }

  /** 依目前的角度投影；x 是履約價、along 是到期時間，都是 0 到 1 */
  const camera = ([low, high]: Range, time: number) => {
    const span = Math.max(0.05, high - low)
    const angle = TURN.middle + TURN.sway * Math.sin(time * TURN.pace)
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]

    return (across: number, along: number, value: number): Spot => {
      const [x, z] = [(across - 0.5) * 1.75, (0.5 - along) * 1.15]
      const y = ((value - low) / span - 0.5) * 0.62
      const depth = x * sin + z * cos
      const k = EYE / (EYE + depth)

      return [(x * cos - z * sin) * 146 * k, -(y * 78 + depth * 56) * k, depth]
    }
  }

  const compose = (spots: readonly Spot[], still: boolean, dt: number): Frame => {
    const [left, right] = bounds(spots.map(([x]) => x))
    const [top, bottom] = bounds(spots.map(([, y]) => y))
    const scale = Math.min(FIT.width / (right - left), FIT.height / (bottom - top))
    const target: Frame = [FIT.x - (left + right) / 2 * scale, FIT.y - (top + bottom) / 2 * scale, scale]
    const from = frame

    frame = from && !still ? target.map((value, i) => ease(from[i], value, dt, FRAME)) as unknown as Frame : target

    return frame
  }

  const drawMesh = (heights: readonly number[][], place: (across: number, along: number, value: number) => Spot, level: (value: number) => number) => {
    const nodes = count(MESH.along).map((j) => count(MESH.across).map((i) => {
      const value = spline(heights.map((row) => row[i]), j / MESH.along * DATA.along)

      return { spot: place(i / MESH.across, j / MESH.along, value), level: level(value) }
    }))
    const faces = nodes.slice(1).flatMap((row, j) => row.slice(1).map((far, i) => {
      const [near, right, left] = [nodes[j][i], nodes[j][i + 1], row[i]]

      return {
        corners: [near.spot, right.spot, far.spot, left.spot],
        depth: near.spot[2] + far.spot[2],
        color: heightColor(clamp((near.level + far.level) / 2), clamp(1 + (right.level - near.level) * 1.4, 0.7, 1.2)),
      }
    }))

    // 遠的先畫，近的蓋上去
    faces.sort((a, b) => b.depth - a.depth)

    for (const { corners, color } of faces) {
      pen.ctx.beginPath()
      for (const [x, y] of corners) pen.ctx.lineTo(x, y)
      pen.ctx.closePath()
      pen.ctx.fillStyle = color
      pen.ctx.fill()
      pen.ctx.strokeStyle = color
      pen.ctx.lineWidth = 0.8
      pen.ctx.stroke()
    }
  }

  return (model: FitModel, { still }: StageView, dt: number, time: number) => {
    const { heights, range: [low, high] } = follow(model, still, dt)
    const project = camera([low, high], time)
    const corners = heights.flatMap((row, j) => row.map((value, i) => project(i / DATA.across, j / DATA.along, value)))
    const [offsetX, offsetY, scale] = compose(corners, still, dt)
    const place = (across: number, along: number, value: number): Spot => {
      const [x, y, depth] = project(across, along, value)

      return [offsetX + x * scale, offsetY + y * scale, depth]
    }
    const at = (across: number, along: number, value: number): Point => {
      const [x, y] = place(across, along, value)

      return [x, y]
    }
    const smooth = heights.map((row) => count(MESH.across).map((i) => spline(row, i / MESH.across * DATA.across)))

    drawMesh(smooth, place, (value) => (value - low) / Math.max(0.05, high - low))

    pen.ctx.globalAlpha = 0.55
    smooth.forEach((row, j) => pen.poly(row.map((value, i) => at(i / MESH.across, j / DATA.along, value)), INK, 0.8))
    for (const i of count(DATA.across)) pen.poly(heights.map((row, j) => at(i / DATA.across, j / DATA.along, row[i])), INK, 0.8)
    pen.ctx.globalAlpha = 1

    model.points.forEach((row, j) => row.forEach((value, i) => {
      const [x, y] = at(i / DATA.across, j / DATA.along, value)

      pen.disc(x, y, 1.7, INK)
      pen.disc(x, y, 1.2, '#fff')
    }))

    // 正中央那一條，加上沿著它跑的光點
    const spine = heights.map((row, j) => at(0.5, j / DATA.along, row[DATA.across / 2]))
    const run = time * 0.35 % 1 * (DATA.along - 0.001)
    const i = Math.floor(run)

    pen.poly(spine, 'rgba(255,255,255,.28)', 7)
    pen.poly(spine, '#fff', 2.2)
    pen.glow(mix(spine[i][0], spine[i + 1][0], run - i), mix(spine[i][1], spine[i + 1][1], run - i), 14, '#ffffff', 0.9)
  }
}

/** 下面四格的範圍、單位與小數位數 */
const DIALS = [
  { low: 10, high: 50, unit: '%', digits: 1 },
  { low: 10, high: 50, unit: '%', digits: 1 },
  { low: 0.1, high: 1.5, unit: '', digits: 2 },
  { low: -1, high: 0, unit: '', digits: 2 },
] as const

/** 四個參數各一格：黃色菱形是目前的估計，白線是真正的答案 */
export function drawDials(pen: ReadoutPen, { guess, truth }: FitModel, labels?: readonly string[]) {
  const read = ([now, long, sway, link]: FitModel['guess']) => [Math.sqrt(now) * 100, Math.sqrt(long) * 100, sway, link]
  const answers = read(truth)

  read(guess).forEach((value, i) => {
    const { low, high, unit, digits } = DIALS[i]
    const x = i * 85
    const toX = (shown: number) => x + 6 + clamp((shown - low) / (high - low)) * 66

    pen.rect(x, 162, 79, 70, '#06070f')
    pen.box([x + 0.5, 162.5, 78, 69], { stroke: '#141627', radius: 0 })
    if (labels) pen.text(labels[i], x + 4, 174, { size: 8.6, color: '#aab0c4' })
    pen.text(value.toFixed(digits) + unit, x + 74, 190, { size: 11, color: TONE.yellow, align: 'right', weight: 600 })
    pen.line([x + 6, 221], [x + 72, 221], '#2a2d42', 2)
    pen.line([x + 6, 221], [toX(value), 221], TONE.yellow, 2)
    pen.line([toX(answers[i]), 214], [toX(answers[i]), 228], '#fff')

    pen.ctx.save()
    pen.ctx.translate(toX(value), 221)
    pen.ctx.rotate(Math.PI / 4)
    pen.box([-4, -4, 8, 8], { fill: '#06070f', stroke: TONE.yellow, radius: 0, lineWidth: 1.8 })
    pen.ctx.restore()
  })
}
