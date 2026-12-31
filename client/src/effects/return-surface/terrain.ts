import { DAY } from '../core/daylight'
import { createBitmap } from '../core/layer'
import { clamp, mix } from '../core/math'
import { FAST, SIDE, SLOW } from './model'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

/** 地形在畫面上的位置：菱形地板的中心、寬和高，以及曲面離地多高、最高再高多少 */
export interface Ground {
  x: number
  y: number
  width: number
  height: number
  lift: number
  tall: number
}

/** 由低到高：深紫、淡紫、淡綠、綠、淡橘、橘 */
const STOPS = [
  [0, 84, 48, 160], [0.2, 146, 118, 208], [0.42, 222, 213, 243], [0.5, 188, 212, 160], [0.68, 112, 160, 84], [0.8, 246, 205, 140], [1, 222, 112, 34],
] as const
const TONES = 64
const LINE = 'rgba(40,28,62,.42)'

/** 地板上每隔幾格一條線 */
export const EVERY = 8

function channelsAt(level: number): readonly [number, number, number] {
  const above = STOPS.findIndex(([at]) => at >= level)
  const [from, to] = [STOPS[Math.max(0, above - 1)], STOPS[Math.max(0, above)]]
  const k = to[0] === from[0] ? 0 : (level - from[0]) / (to[0] - from[0])

  return [mix(from[1], to[1], k), mix(from[2], to[2], k), mix(from[3], to[3], k)]
}

const PALETTE = Array.from({ length: TONES }, (_, i) => channelsAt(i / (TONES - 1)))
const COLORS = PALETTE.map((channels) => `rgb(${channels.map(Math.round).join(',')})`)
const toneOf = (level: number) => Math.round(clamp(level) * (TONES - 1))

export const colorAt = (level: number): string => COLORS[toneOf(level)]

/** 快線往右下、慢線往左下；最短的兩條線在最後面 */
export const onFloor = ({ x, y, width, height }: Ground, fast: number, slow: number): Point => {
  const [a, b] = [fast / (SIDE - 1), 1 - slow / (SIDE - 1)]

  return [x + (a + b - 1) * width / 2, y + (a - b) * height / 2]
}

export const onSurface = (ground: Ground, fast: number, slow: number, level: number): Point => {
  const [x, y] = onFloor(ground, fast, slow)

  return [x, y - ground.lift - level * ground.tall]
}

/** 不在格子點上的高度，由旁邊四格混出來 */
export function levelAt(levels: Float32Array, fast: number, slow: number): number {
  const [i, j] = [Math.min(SIDE - 2, Math.floor(fast)), Math.min(SIDE - 2, Math.floor(slow))]
  const [u, v] = [fast - i, slow - j]
  const at = (across: number, along: number) => levels[along * SIDE + across]

  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v)
}

/** 躺在地上的熱圖：一格一個像素的小圖，斜斜地貼成菱形 */
export function createFloor(pen: Pen) {
  const { ctx } = pen
  const bitmap = createBitmap(SIDE, SIDE)

  return (ground: Ground, levels: Float32Array) => {
    const image = bitmap((i, pixels, at) => pixels.set([...PALETTE[toneOf(levels[i])], 255], at))
    const [back, right, left, front] = [onFloor(ground, 0, 0), onFloor(ground, SIDE - 1, 0), onFloor(ground, 0, SIDE - 1), onFloor(ground, SIDE - 1, SIDE - 1)]

    pen.area([[left[0], left[1] + 7], [front[0], front[1] + 7], [right[0], right[1] + 7], back], 'rgba(70,50,110,.1)')
    ctx.save()
    ctx.transform((right[0] - back[0]) / SIDE, (right[1] - back[1]) / SIDE, (left[0] - back[0]) / SIDE, (left[1] - back[1]) / SIDE, back[0], back[1])
    ctx.drawImage(image, 0, 0)
    ctx.restore()

    for (let i = 0; i < SIDE; i += EVERY) {
      pen.line(onFloor(ground, i, 0), onFloor(ground, i, SIDE - 1), LINE, 0.6)
      pen.line(onFloor(ground, 0, i), onFloor(ground, SIDE - 1, i), LINE, 0.6)
    }
  }
}

/** 曲面：從最後面一格一格往前畫，近的蓋住遠的 */
export function drawSurface({ ctx }: Pen, ground: Ground, levels: Float32Array) {
  ctx.strokeStyle = LINE
  ctx.lineWidth = 0.45
  ctx.lineJoin = 'round'

  for (let j = 0; j < SIDE - 1; j++) {
    for (let i = 0; i < SIDE - 1; i++) {
      const at = j * SIDE + i
      const [a, b, c, d] = [levels[at], levels[at + 1], levels[at + SIDE + 1], levels[at + SIDE]]

      ctx.beginPath()
      ctx.moveTo(...onSurface(ground, i, j, a))
      ctx.lineTo(...onSurface(ground, i + 1, j, b))
      ctx.lineTo(...onSurface(ground, i + 1, j + 1, c))
      ctx.lineTo(...onSurface(ground, i, j + 1, d))
      ctx.closePath()
      ctx.fillStyle = colorAt((a + b + c + d) / 4)
      ctx.fill()
      ctx.stroke()
    }
  }
}

/** 前面兩條邊往地上垂的虛線，以及地板旁邊的刻度與名稱 */
export function drawAxes(pen: Pen, ground: Ground, levels: Float32Array, [fastName, slowName]: readonly [string, string], mono: string) {
  const last = SIDE - 1
  const style = { size: 9, color: DAY.dim, font: mono, align: 'center' } as const

  for (let i = 0; i <= last; i += EVERY) {
    pen.line(onSurface(ground, i, last, levelAt(levels, i, last)), onFloor(ground, i, last), 'rgba(60,50,90,.35)', 0.7, [2, 3])
    pen.line(onSurface(ground, last, i, levelAt(levels, last, i)), onFloor(ground, last, i), 'rgba(60,50,90,.35)', 0.7, [2, 3])
    if (i === 0 || i === last) continue

    const [left, right] = [onFloor(ground, i, last), onFloor(ground, last, i)]

    pen.text(String(FAST[i]), left[0] - 9, left[1] + 13, style)
    pen.text(String(SLOW[i]), right[0] + 9, right[1] + 13, style)
  }

  const slope = Math.atan2(ground.height, ground.width)
  const along = (name: string, [x, y]: Point, angle: number) => {
    pen.ctx.save()
    pen.ctx.translate(x, y)
    pen.ctx.rotate(angle)
    pen.text(name, 0, 0, { ...style, size: 9.5, color: DAY.ink })
    pen.ctx.restore()
  }
  const [left, right] = [onFloor(ground, last / 2, last), onFloor(ground, last, last / 2)]

  along(fastName, [left[0] - 16, left[1] + 26], slope)
  along(slowName, [right[0] + 16, right[1] + 26], -slope)
}
