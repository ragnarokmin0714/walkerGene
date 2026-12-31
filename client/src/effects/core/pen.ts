import { clamp, TAU } from './math'
import type { Point } from './types'

export interface TextStyle {
  size?: number
  color?: string
  align?: CanvasTextAlign
  weight?: number
  font?: string
}

export interface PenDefaults {
  font: string
  size: number
  color: string
  /** 不給就是 400 */
  weight?: number
  /** 光暈從中心到邊緣的兩個中間色階：[位置, 透明度 hex] */
  glow: readonly [readonly [number, string], readonly [number, string]]
}

export type Paint = string | CanvasGradient

export interface BoxStyle {
  stroke?: Paint
  fill?: Paint
  /** 圓角；0 是直角 */
  radius?: number
  lineWidth?: number
}

/** #rrggbb 加上透明度 */
export const translucent = (hex: string, alpha: number): string => {
  const channel = (at: number) => parseInt(hex.slice(at, at + 2), 16)

  return `rgba(${channel(1)},${channel(3)},${channel(5)},${alpha})`
}

const GLOW_SIZE = 64
const sprites = new Map<string, HTMLCanvasElement>()

/** 光暈先畫成小圖再縮放貼上，比每次建立漸層快很多；同色共用一張 */
function glowSprite(color: string, stops: PenDefaults['glow']): HTMLCanvasElement {
  const key = `${color}|${stops.flat().join(',')}`
  const cached = sprites.get(key)

  if (cached) return cached

  const sprite = document.createElement('canvas')
  const half = GLOW_SIZE / 2

  sprite.width = GLOW_SIZE
  sprite.height = GLOW_SIZE

  const ctx = sprite.getContext('2d')

  if (ctx) {
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)

    gradient.addColorStop(0, color)
    for (const [at, alpha] of stops) gradient.addColorStop(at, color + alpha)
    gradient.addColorStop(1, `${color}00`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE)
  }

  sprites.set(key, sprite)

  return sprite
}

/** 線條 */
function createLines(ctx: CanvasRenderingContext2D) {
  const line = (from: Point, to: Point, color: Paint, width = 1, dash?: readonly number[]) => {
    ctx.beginPath()
    ctx.moveTo(from[0], from[1])
    ctx.lineTo(to[0], to[1])
    ctx.strokeStyle = color
    ctx.lineWidth = width
    if (dash) ctx.setLineDash(dash as number[])
    ctx.stroke()
    if (dash) ctx.setLineDash([])
  }

  const poly = (points: readonly Point[], color: Paint, width = 1.5, dash?: readonly number[]) => {
    ctx.beginPath()
    for (const point of points) ctx.lineTo(point[0], point[1])
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    if (dash) ctx.setLineDash(dash as number[])
    ctx.stroke()
    if (dash) ctx.setLineDash([])
  }

  /** 圓圈；給了 from 與 to（徑度）就只畫那一段 */
  const ring = (x: number, y: number, radius: number, color: Paint, width = 1, from = 0, to = TAU) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(x, y, radius, from, to)
    ctx.stroke()
  }

  /** 用二次曲線把折線磨圓，只加進目前的路徑，要自己 stroke 或 fill */
  const curve = (points: readonly Point[]) => {
    ctx.moveTo(points[0][0], points[0][1])

    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i]
      const [nextX, nextY] = points[i + 1]

      ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2)
    }

    const [endX, endY] = points[points.length - 1]

    ctx.lineTo(endX, endY)
  }

  return { line, poly, ring, curve }
}

/** 填滿的形狀與外框 */
function createShapes(ctx: CanvasRenderingContext2D) {
  /** 把折線圍起來的範圍填滿 */
  const area = (points: readonly Point[], color: Paint) => {
    ctx.beginPath()
    for (const point of points) ctx.lineTo(point[0], point[1])
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }

  const rect = (x: number, y: number, width: number, height: number, color: Paint) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }

  const disc = (x: number, y: number, radius: number, color: Paint) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, TAU)
    ctx.fill()
  }

  /** 尖端朝上的小三角形 */
  const triangle = (x: number, y: number, size: number, color: Paint) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x, y - size)
    ctx.lineTo(x + size * 0.8, y + size * 0.6)
    ctx.lineTo(x - size * 0.8, y + size * 0.6)
    ctx.fill()
  }

  const box = (
    [x, y, width, height]: readonly [number, number, number, number],
    { stroke, fill, radius = 3, lineWidth = 1 }: BoxStyle,
  ) => {
    ctx.beginPath()
    if (radius) ctx.roundRect(x, y, width, height, radius)
    if (fill) {
      ctx.fillStyle = fill
      if (radius) ctx.fill()
      else ctx.fillRect(x, y, width, height)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = lineWidth
      if (radius) ctx.stroke()
      else ctx.strokeRect(x, y, width, height)
    }
  }

  /** 只在範圍裡畫，超出的部分裁掉 */
  const clip = ([x, y, width, height]: readonly [number, number, number, number], draw: () => void) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, width, height)
    ctx.clip()
    draw()
    ctx.restore()
  }

  return { area, rect, disc, triangle, box, clip }
}

/** 把常用的畫法包成一組，每個特效帶自己的預設字型與顏色 */
export function createPen(ctx: CanvasRenderingContext2D, defaults: PenDefaults) {
  const setFont = ({ size = defaults.size, weight = defaults.weight ?? 400, font = defaults.font }: TextStyle) => {
    ctx.font = `${weight} ${size}px ${font}`
  }

  const text = (value: string, x: number, y: number, style: TextStyle = {}) => {
    const { color = defaults.color, align = 'left' } = style

    setFont(style)
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }

  /** 這段字會有多寬 */
  const widthOf = (value: string, style: TextStyle = {}): number => {
    setFont(style)

    return ctx.measureText(value).width
  }

  const glow = (x: number, y: number, radius: number, color: string, alpha = 1) => {
    const before = ctx.globalAlpha

    ctx.globalAlpha = before * clamp(alpha)
    ctx.drawImage(
      glowSprite(color, defaults.glow),
      x - radius,
      y - radius,
      radius * 2,
      radius * 2,
    )
    ctx.globalAlpha = before
  }

  return { ctx, font: defaults.font, text, widthOf, glow, ...createLines(ctx), ...createShapes(ctx) }
}

export type Pen = ReturnType<typeof createPen>
