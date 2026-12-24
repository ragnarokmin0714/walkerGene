import { clamp, ease } from '../core/math'
import { project, type Scene } from './layers'
import type { OrbitGlobeParams, OrbitHub } from './types'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 節點徽章在畫面上的位置，點擊與懸停判斷用 */
export interface HubSpot {
  x: number
  y: number
  radius: number
  depth: number
}

const ASCII = /^[\x20-\x7e·×▶✓]*$/

/** 等寬英數字直接用字數估；含中文時才真的量寬度 */
const textWidth = ({ pen, fonts }: Scene, value: string, size: number, perChar: number) => {
  if (ASCII.test(value)) return value.length * perChar

  pen.ctx.font = `400 ${size}px ${fonts.mono}`

  return pen.ctx.measureText(value).width + 2
}

/** 小節點旁的短字，每三秒輪流隱藏三分之一 */
export function drawNotes(scene: Scene, notes: readonly string[], labelled: number) {
  const { pen, points, time } = scene

  notes.forEach((note, i) => {
    const q = points[Math.floor(i / notes.length * labelled)]

    if (q[2] < 0.15 || (Math.floor(time / 3) + i) % 3 === 0) return

    const [px, y] = project(scene, q)
    const x = px + 12

    pen.box([x, y - 7, textWidth(scene, note, 9.5, 5.9) + 9, 14], {
      fill: 'rgba(10,10,4,.84)',
      radius: 1,
    })
    pen.text(note, x + 4.5, y + 3.5, { size: 9.5, color: '#d9c27a' })
  })
}

interface ActiveAlert {
  time: number
  members: number[]
  text: string
}

const ALERT_SECONDS = 1.7

/** 警示：某一群變紅、連成折線，外面加上角框與說明 */
export function createAlerts(random: Random, params: () => OrbitGlobeParams) {
  let wait = 2.2
  let active: ActiveAlert | null = null

  const trigger = ({ network: { nodes, hubs } }: Scene) => {
    const describe = params().describeAlert

    if (!describe) return

    const hub = random.index(hubs.length)
    const members = nodes.map((_, i) => i).filter((i) => nodes[i].hub === hub)

    active = { time: 0, members, text: describe(hub, random) }
    for (const i of members) nodes[i].alarm = ALERT_SECONDS
  }

  const draw = (scene: Scene, alert: ActiveAlert) => {
    const { pen, view, palette: { alarm } } = scene
    const spots = alert.members.map((i) => project(scene, scene.points[i]))
    const shown = spots.slice(0, Math.min(spots.length, 2 + Math.floor(alert.time * 26)))
    const xs = spots.map((p) => p[0])
    const ys = spots.map((p) => p[1])
    const x0 = Math.max(8, Math.min(...xs) - 12)
    const x1 = Math.min(view.width - 8, Math.max(...xs) + 12)
    const y0 = Math.min(...ys) - 12
    const y1 = Math.max(...ys) + 12

    pen.ctx.globalAlpha = clamp(alert.time * 5) * clamp((ALERT_SECONDS - alert.time) * 3)
    pen.poly(shown, alarm, 2.2)
    pen.ctx.fillStyle = '#d9c27a'
    for (const [x, y] of shown) pen.ctx.fillRect(x - 4, y - 4, 8, 8)

    for (const [x, y, h, v] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      pen.poly([[x + 18 * h, y], [x, y], [x, y + 18 * v]], alarm, 2.4)
    }

    const width = textWidth(scene, alert.text, 10.5, 6.4) + 14
    const left = clamp(x0, 6, view.width - width - 6)

    pen.box([left, y0 - 22, width, 17], { fill: alarm, radius: 2 })
    pen.text(alert.text, left + 7, y0 - 10, { size: 10.5, color: '#fff', weight: 800 })
    pen.ctx.globalAlpha = 1
  }

  return (scene: Scene, dt: number) => {
    if (!active) {
      wait -= dt
      if (wait < 0) trigger(scene)

      return
    }

    active.time += dt
    draw(scene, active)

    if (active.time > ALERT_SECONDS) {
      active = null
      wait = random.range(1.6, 3.4)
    }
  }
}

function drawBadge(scene: Scene, spot: HubSpot, index: number, hub: OrbitHub) {
  const { pen, palette, fonts } = scene
  const { x, y, radius, depth } = spot
  const fade = depth > -0.1 ? 1 : 0.5

  pen.ctx.globalAlpha = 1
  pen.glow(x, y, radius * 2.1, palette.primary, 0.5 * fade)
  pen.ctx.globalAlpha = fade
  pen.disc(x, y, radius + 3.5, 'rgba(16,13,3,.85)')
  pen.disc(x, y, radius, hub.filled ? '#fbbf1e' : '#120e02')
  pen.ctx.strokeStyle = hub.filled ? '#ffe48a' : palette.primary
  pen.ctx.lineWidth = 2
  pen.ctx.stroke()
  pen.text(String(index + 1).padStart(2, '0'), x, y + radius * 0.3, {
    size: radius * 0.86,
    color: hub.filled ? '#2b1e00' : palette.highlight,
    align: 'center',
    weight: 700,
    font: fonts.display,
  })
  pen.ctx.globalAlpha = 1
}

interface PlateStyle {
  mark: string
  minWidth: number
}

function drawPlate(scene: Scene, { x, y, radius }: HubSpot, hub: OrbitHub, style: PlateStyle) {
  const { pen, palette } = scene
  const width = Math.max(style.minWidth, textWidth(scene, hub.label, 10, 6) + 24)

  pen.box([x - width / 2 + 14, y + radius + 9, width, 16], {
    stroke: hub.filled ? '#5c4a10' : palette.primary,
    fill: 'rgba(10,9,2,.9)',
    radius: 2,
  })
  pen.text(hub.label, x - width / 2 + 21, y + radius + 20.5, { size: 10, color: '#e9d28a' })
  if (!hub.filled) return

  pen.text(style.mark, x + width / 2 + 6, y + radius + 21, {
    size: 11,
    color: palette.highlight,
    align: 'right',
    weight: 800,
  })
}

/** 大節點徽章與名牌，由後往前畫；回傳各徽章位置供點擊判斷 */
export function drawHubs(scene: Scene, params: OrbitGlobeParams): HubSpot[] {
  const { hubs, labelFrom = 0, filledMark = '✓', plateWidth = 0 } = params
  const spots = scene.hubPoints.map((h): HubSpot => {
    const [x, y] = project(scene, h)

    return { x, y, radius: 19 * (1 + h[2] * 0.22), depth: h[2] }
  })

  spots
    .map((_, i) => i)
    .sort((a, b) => spots[a].depth - spots[b].depth)
    .forEach((i) => {
      drawBadge(scene, spots[i], i, hubs[i])
      if (i >= labelFrom && spots[i].depth > -0.05) {
        drawPlate(scene, spots[i], hubs[i], { mark: filledMark, minWidth: plateWidth })
      }
    })

  return spots
}

export function drawLeaders(scene: Scene, { leaders = [] }: OrbitGlobeParams) {
  for (const { hub, start, bendY, color } of leaders) {
    const target = scene.hubPoints[hub]

    if (!target) continue

    scene.pen.poly([start, [start[0], bendY], project(scene, target)], color, 1.3)
    scene.pen.disc(start[0], start[1], 3, color)
  }
}

/** 在小節點之間游移的瞄準框 */
export function createReticle(random: Random) {
  const at = { x: -114, y: -108 }
  let target: Point = [-14, -8]
  let wait = 0

  return (scene: Scene, dt: number) => {
    const { pen, cx, cy, palette: { highlight } } = scene

    wait -= dt

    if (wait < 0) {
      wait = random.range(0.7, 1.6)

      const [x, y] = project(scene, random.pick(scene.points))

      target = [x - cx, y - cy]
    }

    at.x = ease(at.x, target[0], dt, 0.12)
    at.y = ease(at.y, target[1], dt, 0.12)

    const x = cx + at.x
    const y = cy + at.y

    for (const [h, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      pen.poly([[x - 19 * h, y - 9 * v], [x - 19 * h, y - 19 * v], [x - 9 * h, y - 19 * v]], highlight, 1.6)
    }

    pen.ctx.fillStyle = '#fff'
    pen.ctx.fillRect(x - 2, y - 2, 4, 4)
  }
}
