import { TAU } from '../core/math'
import type { Spot } from './data'

/** 圖紙上的墨色 */
export const INK = {
  paper: '#20262e',
  white: '#eef1f4',
  gray: '#8d959e',
  dark: '#59626c',
  cyan: '#12e4ea',
  yellow: '#f0ec1a',
  green: '#12c81c',
  /** 尺寸數字 */
  lime: '#4be052',
  magenta: '#d92bd6',
  orange: '#d06a1c',
  red: '#d8203c',
} as const

/** 小於這個像素的字看不清楚，不畫 */
const SMALLEST_TEXT = 1.7

/** 圖要畫在哪裡 */
interface Target {
  ctx: CanvasRenderingContext2D
  font: string
  /** 一英尺是幾個像素 */
  scale: number
  /** 房子的原點在畫布的哪裡 */
  x: number
  y: number
  /** 線條粗細的倍率 */
  weight: number
  /** 沒畫到的地方保持透明，之後要立起來貼進立體場景 */
  isClear?: boolean
}

interface PathStyle {
  width?: number
  dash?: readonly number[]
  closed?: boolean
}

interface NoteStyle {
  color?: string
  align?: CanvasTextAlign
  /** 逆時針轉多少徑度 */
  turn?: number
}

export type Segment = readonly [x0: number, y0: number, x1: number, y1: number]

/** 製圖板：座標與長度都用英尺，線條粗細用像素 */
export class Board {
  readonly ctx: CanvasRenderingContext2D

  readonly scale: number

  readonly weight: number

  private readonly target: Target

  constructor(target: Target) {
    this.target = target
    this.ctx = target.ctx
    this.scale = target.scale
    this.weight = target.weight
  }

  px(x: number): number {
    return this.target.x + x * this.scale
  }

  py(y: number): number {
    return this.target.y - y * this.scale
  }

  /** 原點移到別處的同一塊板子 */
  shift(dx: number, dy: number): Board {
    return new Board({ ...this.target, x: this.px(dx), y: this.py(dy) })
  }

  stroke(color: string, width = 1) {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = width * this.weight
    this.ctx.stroke()
  }

  trace(points: readonly Spot[], closed = true) {
    this.ctx.beginPath()
    for (const [x, y] of points) this.ctx.lineTo(this.px(x), this.py(y))
    if (closed) this.ctx.closePath()
  }

  path(points: readonly Spot[], color: string, { width = 1, dash, closed = false }: PathStyle = {}) {
    this.trace(points, closed)
    this.dashed(dash, () => this.stroke(color, width))
  }

  lines(segments: readonly Segment[], color: string, { width = 1, dash }: PathStyle = {}) {
    this.ctx.beginPath()

    for (const [x0, y0, x1, y1] of segments) {
      this.ctx.moveTo(this.px(x0), this.py(y0))
      this.ctx.lineTo(this.px(x1), this.py(y1))
    }

    this.dashed(dash, () => this.stroke(color, width))
  }

  rect([x0, y0, x1, y1]: Segment, color: string, style: PathStyle = {}) {
    this.path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], color, { ...style, closed: true })
  }

  circle(x: number, y: number, radius: number, color: string, width = 1) {
    this.ctx.beginPath()
    this.ctx.arc(this.px(x), this.py(y), radius * this.scale, 0, TAU)
    this.stroke(color, width)
  }

  oval(x: number, y: number, [across, down]: Spot, color: string, width = 1) {
    this.ctx.beginPath()
    this.ctx.ellipse(this.px(x), this.py(y), across * this.scale, down * this.scale, 0, 0, TAU)
    this.stroke(color, width)
  }

  /** 蓋掉後面的東西 */
  erase(points: readonly Spot[]) {
    if (this.target.isClear) this.ctx.globalCompositeOperation = 'destination-out'
    this.ctx.fillStyle = INK.paper
    this.trace(points)
    this.ctx.fill()
    this.ctx.globalCompositeOperation = 'source-over'
  }

  /** 只畫在這個範圍裡 */
  within(points: readonly Spot[], draw: () => void) {
    this.ctx.save()
    this.trace(points)
    this.ctx.clip()
    draw()
    this.ctx.restore()
  }

  /** 字的高度也用英尺 */
  text(value: string, x: number, y: number, height: number, style: NoteStyle = {}) {
    const { color = INK.white, align = 'center', turn = 0 } = style
    const { ctx } = this
    const size = height * this.scale

    if (size < SMALLEST_TEXT) return

    ctx.save()
    ctx.translate(this.px(x), this.py(y))
    if (turn) ctx.rotate(-turn)
    ctx.font = `400 ${size.toFixed(1)}px ${this.target.font}`
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value, 0, size * 0.35)
    ctx.restore()
  }

  private dashed(dash: readonly number[] | undefined, draw: () => void) {
    if (dash) this.ctx.setLineDash(dash as number[])
    draw()
    if (dash) this.ctx.setLineDash([])
  }
}
