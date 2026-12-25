import { TAU } from '../core/math'
import { teal, TEAL, WHITE, type Area } from './panes'
import type { Hunt, Source } from './hunt'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

const TICKS = 72
const SPOKES = 12
/** 兩個測向站在圓周上的方向；中間的夾角夠大，交會點才準 */
const STATIONS = [-2.25, 2.25] as const
const LINE = '#f2f7a0'

/** 兩條線的交點；平行時回傳 null */
function crossing(a: Point, angleA: number, b: Point, angleB: number): Point | null {
  const [ax, ay] = [Math.sin(angleA), -Math.cos(angleA)]
  const [bx, by] = [Math.sin(angleB), -Math.cos(angleB)]
  const spread = ax * by - ay * bx

  if (Math.abs(spread) < 0.05) return null

  const along = ((b[0] - a[0]) * by - (b[1] - a[1]) * bx) / spread

  return along > 0 ? [a[0] + ax * along, a[1] + ay * along] : null
}

/** 方位盤：兩個測向站各給一條方位線，誤差越來越小，最後交會在訊號來源 */
export function createBearing(pen: Pen) {
  const { ctx } = pen
  let time = 0

  const drawDial = ([x, y]: Point, radius: number) => {
    for (const [size, alpha] of [[1, 0.9], [0.94, 0.4], [0.66, 0.35], [0.33, 0.35]]) {
      pen.ring(x, y, radius * size, teal(alpha), 1)
    }

    for (let i = 0; i < TICKS; i++) {
      const angle = i / TICKS * TAU
      const inner = i % 6 ? 0.965 : 0.9

      pen.line(
        [x + Math.sin(angle) * radius * inner, y - Math.cos(angle) * radius * inner],
        [x + Math.sin(angle) * radius, y - Math.cos(angle) * radius],
        teal(i % 6 ? 0.55 : 1),
      )
    }

    for (let i = 0; i < SPOKES; i++) {
      const angle = i / SPOKES * TAU
      const [dx, dy] = [Math.sin(angle), -Math.cos(angle)]

      pen.line(
        [x + dx * radius * 0.1, y + dy * radius * 0.1], [x + dx * radius * 0.88, y + dy * radius * 0.88],
        teal(0.34), 0.8, i % 3 ? [2, 4] : undefined,
      )
      if (radius > 70) {
        pen.text(String(i * 30).padStart(3, '0'), x + dx * radius * 0.8, y + dy * radius * 0.8 + 2, {
          align: 'center', size: 5.5, color: teal(0.75),
        })
      }
    }
  }

  const drawMark = ([x, y]: Point, { lock, since }: Hunt) => {
    const reach = since > 0 ? 9 : 9 + 26 * (1 - lock)

    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [cx, cy] = [x + dx * reach, y + dy * reach]

      pen.poly([[cx - dx * 5, cy], [cx, cy], [cx, cy - dy * 5]], since > 0 ? WHITE : TEAL, 1.6)
    }

    if (since <= 0) return

    const spread = since * 0.7 % 1

    pen.ring(x, y, 4 + spread * 30, `rgba(242,247,160,${0.8 * (1 - spread)})`, 1.2)
    pen.glow(x, y, 15, LINE, 0.9)
    pen.disc(x, y, 2.4, '#fffde6')
  }

  return ([left, top, width, height]: Area, hunt: Hunt, dt: number) => {
    const radius = Math.min(width, height) / 2 - 11
    const center: Point = [left + width / 2, top + height / 2]
    const place = ({ angle, distance }: Source): Point =>
      [center[0] + Math.sin(angle) * distance * radius, center[1] - Math.cos(angle) * distance * radius]
    const target = place(hunt.source)

    time += dt
    drawDial(center, radius)
    hunt.found.forEach((source, i) => {
      const [x, y] = place(source)

      ctx.globalAlpha = 0.7 - i * 0.15
      pen.ring(x, y, 3, TEAL)
    })
    ctx.globalAlpha = 1

    const lines = STATIONS.map((angle, i) => {
      const from: Point = [center[0] + Math.sin(angle) * radius, center[1] - Math.cos(angle) * radius]
      const exact = Math.atan2(target[0] - from[0], from[1] - target[1])
      const error = (1 - hunt.lock) * 0.62 * Math.sin(time * (1.7 + i * 0.5) + i * 2.4)

      return { from, angle: exact + error }
    })

    ctx.save()
    ctx.beginPath()
    ctx.arc(center[0], center[1], radius, 0, TAU)
    ctx.clip()
    for (const { from, angle } of lines) {
      const far: Point = [from[0] + Math.sin(angle) * radius * 2, from[1] - Math.cos(angle) * radius * 2]

      pen.line(from, far, `rgba(242,247,160,${0.4 + 0.5 * hunt.lock})`, 1.2)
    }

    const [a, b] = lines
    const cross = crossing(a.from, a.angle, b.from, b.angle)

    if (cross) drawMark(cross, hunt)
    ctx.restore()
    for (const { from } of lines) pen.disc(from[0], from[1], 3, LINE)
  }
}
