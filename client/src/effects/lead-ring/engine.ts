import { createDeskPen, WARM } from '../core/desk'
import { clamp, mix, TAU } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createRing, type Ring, type Test } from './model'
import type { LeadRingParams } from './types'
import type { Point } from '../core/types'

const RING = { x: 106, y: 122, radius: 88, node: 15 }
const LIST = { x: 220, right: 336, top: 36, pitch: 19, rows: 8 }
const NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
/** 一組測幾秒；全部測完停幾秒 */
const EACH = 0.34
const HOLD = 4

const seatOf = (index: number, count: number): Point => {
  const angle = TAU * index / count - Math.PI / 2

  return [RING.x + Math.cos(angle) * RING.radius, RING.y + Math.sin(angle) * RING.radius]
}

/** 兩點之間縮短一點，線才不會蓋到圓圈 */
const between = ([ax, ay]: Point, [bx, by]: Point): [Point, Point] => {
  const cut = RING.node / Math.hypot(bx - ax, by - ay)

  return [[mix(ax, bx, cut), mix(ay, by, cut)], [mix(bx, ax, cut), mix(by, ay, cut)]]
}

function drawLinks(pen: Pen, { links }: Ring, seats: readonly Point[], time: number) {
  links.forEach(({ a, b, strength }, i) => {
    const [from, to] = between(seats[a], seats[b])
    const k = 0.5 - 0.5 * Math.cos(time * 0.8 + i)

    pen.line(from, to, translucent(WARM.amber, clamp(strength * 0.75, 0.14, 0.75)), 0.8 + strength * strength * 5)
    pen.disc(mix(from[0], to[0], k), mix(from[1], to[1], k), 1.6, '#fff3d6')
  })
}

function drawArrow(pen: Pen, seats: readonly Point[], { from, to }: Test, time: number) {
  const [start, end] = between(seats[from], seats[to])
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0])
  const k = time * 0.9 % 1

  pen.line(start, end, translucent(WARM.green, 0.3), 6)
  pen.line(start, end, WARM.green, 2)
  pen.area([-0.45, 0, 0.45].map((turn): Point => [
    end[0] - (turn ? 9 * Math.cos(angle + turn) : 0), end[1] - (turn ? 9 * Math.sin(angle + turn) : 0),
  ]), WARM.green)
  pen.glow(mix(start[0], end[0], k), mix(start[1], end[1], k), 9, WARM.green)
}

export default defineSketch<LeadRingParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 9)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const given = initial.names ?? NAMES
  const names = given.length < 3 ? NAMES : given.slice(0, NAMES.length)
  const seats = names.map((_, i) => seatOf(i, names.length))
  const options = { link: clamp(initial.link ?? 0.45, 0, 0.9), lead: clamp(initial.lead ?? 0, 0, 0.6) }
  let ring = createRing(random, names.length, options)
  let time = 0
  let clock = 0

  const drawSeats = (busy: readonly number[]) => {
    names.forEach((name, i) => {
      const [x, y] = seats[i]
      const color = busy.includes(i) ? WARM.red : WARM.amber

      pen.glow(x, y, RING.node * 1.7, color, busy.includes(i) ? 0.45 : 0.14)
      pen.disc(x, y, RING.node, '#0b0805')
      pen.ring(x, y, RING.node, color, 1.6)
      pen.text(name, x, y + 3.4, { size: Math.min(10.5, 40 / name.length), align: 'center', weight: 800 })
    })
  }

  /** 右邊的清單：最新測的在最下面，舊的往上淡掉 */
  const drawList = (tested: readonly Test[], day = '') => {
    tested.slice(-LIST.rows).forEach(({ from, to, lag, isLeader }, i, rows) => {
      const y = LIST.top + i * LIST.pitch
      const color = isLeader ? WARM.green : WARM.red

      ctx.globalAlpha = isLeader ? 1 : 0.25 + 0.75 * (i + 1) / rows.length
      pen.text(`${names[from]}→${names[to]}`, LIST.x, y)
      pen.text(`${lag}${day}`, LIST.right - 18, y, { color: WARM.dim, align: 'right' })
      pen.text(isLeader ? '✓' : '×', LIST.right, y, { size: 11, color, align: 'right', weight: 800 })
      ctx.globalAlpha = 1
    })
  }

  return {
    design: READOUT,
    settle: 4,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed
      clock += dt * speed

      if (clock > ring.tests.length * EACH + HOLD) {
        clock = 0
        ring = createRing(random, names.length, options)
      }

      const done = Math.min(ring.tests.length, Math.floor(clock / EACH) + 1)
      const tested = ring.tests.slice(0, done)
      const now = done < ring.tests.length ? tested[done - 1] : null
      const leaders = tested.filter(({ isLeader }) => isLeader)

      drawLinks(pen, ring, seats, time)
      if (now) pen.line(...between(seats[now.from], seats[now.to]), WARM.red, 1.8, [4, 3])
      for (const leader of leaders) drawArrow(pen, seats, leader, time)
      drawSeats(now ? [now.from, now.to] : [])
      drawList(tested, labels.day)
      if (labels.title) pen.text(labels.title, LIST.x, 14, { color: WARM.dim })
      if (labels.progress) {
        pen.text(fill(labels.progress, { tested: done, total: ring.tests.length }), LIST.x, 196, { color: WARM.dim })
      }

      if (labels.found) {
        pen.text(fill(labels.found, { count: leaders.length }), LIST.x, 212, {
          size: 11, color: leaders.length ? WARM.green : WARM.red, weight: 800,
        })
      }

      if (labels.gold) pen.text(labels.gold, LIST.x, 228, { size: 8.4, color: WARM.amber })
    },
  }
})
