import { clamp } from '../core/math'
import { teal, WHITE, type Area } from './panes'
import type { Hunt } from './hunt'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

/** 扇形張開的角度，從正中央往兩邊各幾徑度 */
const SPREAD = 1.36
const PACE = 1.25
const GRID = 11
const SPOKES = 9
const TRAIL = 16
const UP = -Math.PI / 2

const at = ([x, y]: Point, angle: number, distance: number): Point =>
  [x + Math.sin(angle) * distance, y - Math.cos(angle) * distance]

/** 扇形掃描：光束左右來回，掃過訊號時亮一下再慢慢暗掉 */
export function createSweep(pen: Pen) {
  const { ctx } = pen
  let time = 0
  let beam = 0
  let echo = 0

  const drawGrid = ([x, y, width, height]: Area) => {
    ctx.beginPath()
    for (let left = x + GRID; left < x + width; left += GRID) ctx.rect(left, y, 0.5, height)
    for (let top = y + GRID; top < y + height; top += GRID) ctx.rect(x, top, width, 0.5)
    ctx.fillStyle = teal(0.17)
    ctx.fill()
  }

  const arc = (center: Point, radius: number, from: number, to: number) => {
    ctx.arc(center[0], center[1], radius, UP + from, UP + to, from > to)
  }

  const drawFan = (center: Point, radius: number) => {
    ctx.beginPath()
    arc(center, radius * 0.94, -SPREAD, SPREAD)
    arc(center, radius * 0.74, SPREAD, -SPREAD)
    ctx.closePath()
    ctx.fillStyle = teal(0.36)
    ctx.fill()

    for (const [size, alpha] of [[1, 0.9], [0.94, 0.6], [0.74, 0.6], [0.5, 0.4], [0.27, 0.4]]) {
      ctx.beginPath()
      arc(center, radius * size, -SPREAD, SPREAD)
      ctx.strokeStyle = teal(alpha)
      ctx.lineWidth = 1
      ctx.stroke()
    }

    for (let i = 0; i < SPOKES; i++) {
      const angle = (i / (SPOKES - 1) * 2 - 1) * SPREAD

      pen.line(at(center, angle, radius * 0.27), at(center, angle, radius), teal(0.4), 0.8)
    }
  }

  const drawBeam = (center: Point, radius: number) => {
    const behind = Math.cos(time * PACE) > 0 ? -1 : 1

    for (let i = 0; i < TRAIL; i++) {
      const near = clamp(beam + behind * i * 0.036, -SPREAD, SPREAD)
      const far = clamp(beam + behind * (i + 1) * 0.036, -SPREAD, SPREAD)

      ctx.beginPath()
      ctx.moveTo(center[0], center[1])
      arc(center, radius, Math.min(near, far), Math.max(near, far))
      ctx.fillStyle = teal(0.42 * (1 - i / TRAIL) ** 2)
      ctx.fill()
    }

    pen.line(center, at(center, beam, radius), WHITE, 1.4)
  }

  return ([x, y, width, height]: Area, { source }: Hunt, dt: number) => {
    const center: Point = [x + width / 2, y + height - 8]
    const radius = Math.min(width / 2 / Math.sin(SPREAD) - 8, height - 16)
    const before = beam

    time += dt
    beam = Math.sin(time * PACE) * SPREAD
    // 光束這一格跨過訊號的方向，就算掃到了
    if ((before - source.angle) * (beam - source.angle) <= 0) echo = 1
    else echo *= Math.exp(-dt / 0.8)

    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, width, height)
    ctx.clip()
    drawGrid([x, y, width, height])
    drawFan(center, radius)
    drawBeam(center, radius)

    const [blipX, blipY] = at(center, source.angle, source.distance * radius)

    pen.glow(blipX, blipY, 16, '#f2f7a0', echo)
    pen.disc(blipX, blipY, 2.6, `rgba(250,252,214,${0.12 + 0.88 * echo})`)
    ctx.restore()
  }
}
