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
  /** 光暈從中心到邊緣的兩個中間色階：[位置, 透明度 hex] */
  glow: readonly [readonly [number, string], readonly [number, string]]
}

export type Paint = string | CanvasGradient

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

/** 把常用的畫法包成一組，每個特效帶自己的預設字型與顏色 */
export function createPen(ctx: CanvasRenderingContext2D, defaults: PenDefaults) {
  const text = (value: string, x: number, y: number, style: TextStyle = {}) => {
    const { size = defaults.size, color = defaults.color, align = 'left' } = style
    const { weight = 400, font = defaults.font } = style

    ctx.font = `${weight} ${size}px ${font}`
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }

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

  const poly = (points: readonly Point[], color: Paint, width = 1.5) => {
    ctx.beginPath()
    for (const point of points) ctx.lineTo(point[0], point[1])
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.stroke()
  }

  const disc = (x: number, y: number, radius: number, color: Paint) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, TAU)
    ctx.fill()
  }

  const ring = (x: number, y: number, radius: number, color: Paint, width = 1) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, TAU)
    ctx.stroke()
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

  const box = (
    [x, y, width, height]: readonly [number, number, number, number],
    { stroke, fill, radius = 3 }: { stroke?: Paint, fill?: Paint, radius?: number },
  ) => {
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = 1
      ctx.stroke()
    }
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

  return { ctx, text, line, poly, disc, ring, triangle, curve, box, glow }
}

export type Pen = ReturnType<typeof createPen>
