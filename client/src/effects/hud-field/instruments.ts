import { clamp, TAU, wave } from '../core/math'
import type { HudKind } from './types'

/** 儀器上顯示的東西，全部來自這一頁 */
export interface Readings {
  time: number
  /** 累積的轉動角度，捲動時加速 */
  spin: number
  /** 捲到哪裡，0 到 1 */
  progress: number
  /** 滑鼠在畫面上的位置 */
  pointer: readonly [number, number]
  /** 畫面大小 */
  screen: readonly [number, number]
  /** 最近的捲動速度，新的在後面，0 到 1 */
  speeds: readonly number[]
}

type Draw = (ctx: CanvasRenderingContext2D, size: number, readings: Readings) => void

const arc = (ctx: CanvasRenderingContext2D, radius: number, from: number, to: number, width: number) => {
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(0, 0, radius, from, to)
  ctx.stroke()
}

/** 一圈刻度；長短交錯 */
const ticks = (ctx: CanvasRenderingContext2D, radius: number, count: number, length: number, turn: number) => {
  ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const angle = turn + i * TAU / count
    const reach = i % 5 ? length * 0.5 : length

    ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    ctx.lineTo(Math.cos(angle) * (radius + reach), Math.sin(angle) * (radius + reach))
  }
  ctx.stroke()
}

const rings: Draw = (ctx, size, { spin }) => {
  arc(ctx, size, 0, TAU, 1.2)
  ticks(ctx, size * 0.9, 60, size * 0.07, spin * 0.3)
  arc(ctx, size * 0.78, spin, spin + 4.1, size * 0.045)
  arc(ctx, size * 0.68, -spin * 1.6, -spin * 1.6 + 1.2, size * 0.07)
  arc(ctx, size * 0.68, -spin * 1.6 + 2.4, -spin * 1.6 + 3.1, size * 0.07)
  ctx.setLineDash([size * 0.03, size * 0.05])
  arc(ctx, size * 1.14, spin * 0.5, spin * 0.5 + 3.6, size * 0.05)
  ctx.setLineDash([])
  arc(ctx, size * 0.44, 0, TAU, 2)
  // 中間的齒輪
  for (let i = 0; i < 8; i++) {
    const angle = spin * 2 + i * TAU / 8

    arc(ctx, size * 0.34, angle, angle + 0.42, size * 0.09)
  }
}

const sight: Draw = (ctx, size, { spin, pointer: [px, py], screen: [w, h] }) => {
  const [dx, dy] = [(px / w - 0.5) * size * 0.5, (py / h - 0.5) * size * 0.5]

  arc(ctx, size, spin * 0.4, spin * 0.4 + 5, 1.4)
  arc(ctx, size * 0.62, -spin, -spin + 2, size * 0.08)
  ctx.beginPath()
  ctx.moveTo(-size * 1.2, dy)
  ctx.lineTo(size * 1.2, dy)
  ctx.moveTo(dx, -size * 1.2)
  ctx.lineTo(dx, size * 1.2)
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.save()
  ctx.translate(dx, dy)
  arc(ctx, size * 0.16, 0, TAU, 2.4)
  ctx.restore()
  ctx.fillText(`X ${Math.round(px)}`, -size * 1.18, -size * 0.8)
  ctx.fillText(`Y ${Math.round(py)}`, -size * 1.18, -size * 0.8 + 15)
}

/** 長條、圓環和三行數字；圓環是捲到哪裡 */
const panel: Draw = (ctx, size, { time, progress, screen: [w, h], speeds }) => {
  const height = size * 0.3
  const radius = height * 0.34

  ctx.lineWidth = 1.4
  ctx.strokeRect(0, 0, size, height)
  ctx.strokeRect(size * 0.52, 0, 0, height)
  for (let i = 0; i < 9; i++) {
    const level = clamp(0.35 + 0.3 * wave(time * 0.5 + i * 0.7, i) + 0.5 * (speeds.at(-1 - i * 4) ?? 0))

    ctx.fillRect(size * (0.04 + i * 0.05), height * (0.9 - level * 0.7), size * 0.032, height * level * 0.7)
  }
  ctx.save()
  ctx.translate(size * 0.66, height / 2)
  ctx.globalAlpha *= 0.4
  arc(ctx, radius, 0, TAU, radius * 0.36)
  ctx.globalAlpha /= 0.4
  arc(ctx, radius, -TAU / 4, -TAU / 4 + TAU * progress, radius * 0.36)
  ctx.restore()
  ctx.fillText(`${Math.round(progress * 100)}%`, size * 0.8, height * 0.34)
  ctx.fillText(`${w}`, size * 0.8, height * 0.34 + 15)
  ctx.fillText(`${h}`, size * 0.8, height * 0.34 + 30)
}

/** 電路板的走線，光點沿著跑 */
const circuit: Draw = (ctx, size, { time }) => {
  for (let i = 0; i < 7; i++) {
    const y = i * size * 0.075
    const bend = size * (0.35 + 0.08 * (i % 3))
    const drop = size * (i % 2 ? 0.12 : -0.1)
    const path = [[0, y], [bend, y], [bend + Math.abs(drop), y + drop], [size * (0.8 + 0.06 * (i % 4)), y + drop]] as const
    const k = (time * 0.35 + i * 0.29) % 1 * 3
    const [from, to] = [path[Math.floor(k)], path[Math.floor(k) + 1]]

    ctx.lineWidth = i % 3 ? 1.4 : 3
    ctx.beginPath()
    path.forEach(([x, top], j) => (j ? ctx.lineTo(x, top) : ctx.moveTo(x, top)))
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(path[3][0] + 5, path[3][1], 5, 0, TAU)
    ctx.stroke()
    ctx.fillRect(from[0] + (to[0] - from[0]) * (k % 1) - 3, from[1] + (to[1] - from[1]) * (k % 1) - 3, 6, 6)
  }
}

/** 最近的捲動速度 */
const waveform: Draw = (ctx, size, { speeds, time }) => {
  const step = size / speeds.length

  ctx.lineWidth = 1.6
  ctx.beginPath()
  speeds.forEach((speed, i) => {
    const y = Math.sin(i * 0.9 + time * 9) * (2 + speed * size * 0.16)

    if (i) ctx.lineTo(i * step, y)
    else ctx.moveTo(0, y)
  })
  ctx.stroke()
  ctx.strokeRect(0, -size * 0.2, size, size * 0.4)
}

export const INSTRUMENTS: Readonly<Record<HudKind, Draw>> = { rings, sight, panel, circuit, wave: waveform }
