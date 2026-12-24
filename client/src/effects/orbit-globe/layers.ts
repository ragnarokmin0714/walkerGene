import { clamp, mix, TAU } from '../core/math'
import { normalize, rotate, type Mat3, type Vec3 } from './geometry'
import { ARC_STEPS, type Arc, type GlobeNode, type Network } from './network'
import type { OrbitPalette } from './types'
import type { Pen } from '../core/pen'
import type { StageView } from '../core/stage'
import type { EffectFonts, Point } from '../core/types'

/** 一格畫面裡各圖層共用的資料 */
export interface Scene {
  pen: Pen
  view: StageView
  fonts: EffectFonts
  palette: OrbitPalette
  network: Network
  matrix: Mat3
  /** 球心 */
  cx: number
  cy: number
  /** 球的半徑（含縮放） */
  radius: number
  yaw: number
  time: number
  /** 旋轉後的小節點與大節點 */
  points: Vec3[]
  hubPoints: Vec3[]
  arcs: Vec3[][]
}

const RIM = 304
const COMPASS = 455
const AXIS = 424
const LINE = '#17332f'

/** 簡單的透視：越靠近鏡頭放得越大 */
export const project = ({ cx, cy, radius }: Scene, q: Vec3): Point => {
  const k = radius * (1 + q[2] * 0.16)

  return [cx + q[0] * k, cy - q[1] * k]
}

function rimTicks({ pen, cx, cy, yaw }: Scene) {
  for (let i = 0; i < 120; i++) {
    const a = i / 120 * TAU + yaw * 0.3
    const r = i % 10 ? 309 : 314

    pen.line(
      [cx + RIM * Math.cos(a), cy + RIM * Math.sin(a)],
      [cx + r * Math.cos(a), cy + r * Math.sin(a)],
      '#45595a',
    )
  }
}

function compass({ pen, cx, cy, yaw }: Scene) {
  pen.ring(cx, cy, COMPASS, LINE)

  for (let i = 0; i < 36; i++) {
    const a = i / 36 * TAU - yaw * 0.5
    const at = (r: number): Point => [cx + r * Math.cos(a), cy + r * Math.sin(a)]

    pen.line(at(COMPASS), at(463), '#2b4f4c')
    if (i % 3) continue

    const [x, y] = at(474)

    pen.text(String(i * 10).padStart(3, '0'), x, y + 3, {
      size: 8,
      color: '#2f4d4a',
      align: 'center',
    })
  }
}

function axis({ pen, view, cx, cy, palette }: Scene) {
  const reach = Math.min(AXIS, view.height / 2 - 24)
  const top = cy - reach
  const bottom = cy + reach - 6

  pen.line([cx, top], [cx, bottom], '#a07c1c', 1.6)

  for (const offset of [-362, -304, 304, 362]) {
    if (Math.abs(offset) < reach) {
      pen.line([cx - 6, cy + offset], [cx + 6, cy + offset], '#a07c1c', 1.4)
    }
  }

  for (const y of [top, bottom]) {
    pen.box([cx - 17, y - 5, 34, 10], { stroke: palette.primary, fill: '#0a0a04', radius: 2 })
    pen.line([cx - 9, y], [cx + 9, y], palette.primary, 1.5)
  }
}

export function drawBackdrop(scene: Scene) {
  const { pen, cx, cy } = scene
  const gradient = pen.ctx.createRadialGradient(cx, cy, 40, cx, cy, 330)

  gradient.addColorStop(0, 'rgba(90,64,6,.55)')
  gradient.addColorStop(0.55, 'rgba(30,26,34,.75)')
  gradient.addColorStop(1, 'rgba(16,18,28,.7)')
  pen.disc(cx, cy, RIM, gradient)
  pen.ring(cx, cy, RIM, '#3a4748')
  rimTicks(scene)
  compass(scene)
  axis(scene)
}

/** 外層網格；背面全畫，正面抽掉三分之一才不會太密 */
export function drawLattice(scene: Scene, front: boolean) {
  const { pen: { ctx }, network: { shell }, matrix } = scene
  const points = shell.vertices.map((v) => rotate(matrix, v, 0.94))

  ctx.beginPath()

  for (const [a, b] of shell.edges) {
    const isFront = points[a][2] + points[b][2] > 0.1

    if (isFront !== front || (front && (a * 7 + b) % 3 === 0)) continue

    ctx.moveTo(...project(scene, points[a]))
    ctx.lineTo(...project(scene, points[b]))
  }

  ctx.strokeStyle = front ? 'rgba(214,160,40,.20)' : 'rgba(70,84,130,.30)'
  ctx.lineWidth = 0.8
  ctx.stroke()
}

const arcColor = (arc: Arc, alarmed: boolean, alpha: number) => {
  if (alarmed) return `rgba(245,47,87,${alpha})`

  return arc.width > 1 ? `rgba(255,226,130,${alpha})` : `rgba(236,172,20,${alpha * 0.8})`
}

export function drawArcs(scene: Scene, front: boolean, dt: number) {
  const { pen, network: { arcs, nodes } } = scene
  const { ctx } = pen

  arcs.forEach((arc, i) => {
    const path = scene.arcs[i]

    if ((path[7][2] > 0) !== front) return

    const alpha = clamp((arc.life - arc.age) * 2) * (front ? 0.85 : 0.28)
    const alarmed = nodes[arc.from].alarm > 0 && nodes[arc.to].alarm > 0

    ctx.beginPath()
    for (const q of path) ctx.lineTo(...project(scene, q))
    ctx.strokeStyle = arcColor(arc, alarmed, alpha)
    ctx.lineWidth = arc.width * (front ? 1.25 : 0.8)
    ctx.stroke()

    if (!front || !arc.hasPulse || arc.age <= 0.5) return

    arc.pulse = (arc.pulse + dt * arc.pulseSpeed) % 1
    pen.disc(...project(scene, path[Math.floor(arc.pulse * ARC_STEPS)]), 1.7, '#fff6d8')
  })
}

/** 三圈雙線環架，各自緩慢轉動 */
export function drawGimbals(scene: Scene, dt: number) {
  const { pen, network: { gimbals }, matrix, palette } = scene
  const { ctx } = pen

  gimbals.forEach((gimbal, i) => {
    gimbal.angle += dt * (0.35 + i * 0.13)

    const ca = Math.cos(gimbal.tilt + gimbal.angle * 0.4)
    const sa = Math.sin(gimbal.tilt + gimbal.angle * 0.4)
    const cb = Math.cos(gimbal.turn + gimbal.angle * 0.25)
    const sb = Math.sin(gimbal.turn + gimbal.angle * 0.25)
    const at = (t: number, r: number) => {
      const x = Math.cos(t) * r
      const y = Math.sin(t) * r

      return project(scene, rotate(matrix, [x * ca - y * sa * cb, x * sa + y * ca * cb, y * sb]))
    }

    for (const r of [gimbal.radius, gimbal.radius * 0.93]) {
      ctx.beginPath()
      for (let k = 0; k <= 72; k++) ctx.lineTo(...at(k / 72 * TAU, r))
      ctx.strokeStyle = 'rgba(240,176,24,.62)'
      ctx.lineWidth = 1.2
      ctx.stroke()
    }

    ctx.beginPath()

    for (let k = 0; k < 90; k++) {
      ctx.moveTo(...at(k / 90 * TAU, gimbal.radius))
      ctx.lineTo(...at(k / 90 * TAU, gimbal.radius * 0.93))
    }

    ctx.strokeStyle = 'rgba(214,150,14,.30)'
    ctx.stroke()

    for (const k of [0, Math.PI]) {
      const [x, y] = at(k + gimbal.angle, gimbal.radius * 0.965)

      pen.disc(x, y, 4.6, '#120e02')
      ctx.strokeStyle = palette.highlight
      ctx.lineWidth = 1.6
      ctx.stroke()
      pen.disc(x, y, 1.5, palette.highlight)
    }
  })
}

/** 從核心到各大節點的三股線，加上往外跑的光點 */
export function drawSpokes(scene: Scene) {
  const { pen, hubPoints, cx, cy, radius, time } = scene

  hubPoints.forEach((h, i) => {
    const start: Point = [cx + h[0] * radius * 0.3, cy - h[1] * radius * 0.3]
    const end = project(scene, h)

    for (let k = 0; k < 3; k++) {
      const o = (k - 1) * 0.035
      const alpha = h[2] > 0 ? 0.5 : 0.2

      pen.line(start, project(scene, [h[0] + o, h[1] - o, h[2]]), `rgba(250,190,40,${alpha})`)
    }

    for (let k = 0; k < 4; k++) {
      const t = (time * 0.7 + k / 4 + i * 0.13) % 1

      pen.disc(mix(start[0], end[0], t), mix(start[1], end[1], t), 1.5, '#fff0c0')
    }
  })
}

export function drawCage(scene: Scene) {
  const { pen, network: { cage }, matrix, cx, cy, radius, palette } = scene
  const { ctx } = pen
  const points = cage.vertices.map((v) => project(scene, rotate(matrix, v, 0.46)))

  ctx.beginPath()

  for (const [a, b] of cage.edges) {
    ctx.moveTo(...points[a])
    ctx.lineTo(...points[b])
  }

  ctx.strokeStyle = 'rgba(240,182,40,.55)'
  ctx.lineWidth = 1
  ctx.stroke()
  pen.glow(cx, cy, radius * 0.52, palette.primary, 0.8)
}

const LIGHT = normalize([-0.45, 0.75, 0.6])

const faceNormal = (a: Vec3, b: Vec3, d: Vec3): Vec3 => {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]

  return normalize([
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  ])
}

/** 金色核心：逐面打光，只畫朝向鏡頭的面 */
export function drawCore(scene: Scene) {
  const { pen: { ctx }, network: { core }, matrix, time } = scene
  const size = 0.27 + 0.006 * Math.sin(time * 3)
  const points = core.vertices.map((v) => rotate(matrix, v, size))

  for (const [i, j, k] of core.faces) {
    const n = faceNormal(points[i], points[j], points[k])

    if (n[2] <= 0) continue

    const lit = clamp(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])
    const shine = lit ** 14
    const channel = (dark: number, bright: number, gain: number) =>
      Math.round(mix(dark, bright, lit) + shine * gain)

    ctx.fillStyle = `rgb(${channel(150, 255, 20)},${channel(92, 206, 60)},${channel(4, 70, 190)})`
    ctx.beginPath()
    ctx.moveTo(...project(scene, points[i]))
    ctx.lineTo(...project(scene, points[j]))
    ctx.lineTo(...project(scene, points[k]))
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(120,76,0,.35)'
    ctx.lineWidth = 0.7
    ctx.stroke()
  }
}

export function drawNodes(scene: Scene, dt: number) {
  const { pen, points, palette, time, network: { nodes } } = scene

  nodes.forEach((node: GlobeNode, i) => {
    const q = points[i]
    const fade = q[2] > 0 ? 1 : 0.42
    const [x, y] = project(scene, q)
    const size = node.size * (1 + q[2] * 0.25)
    const color = node.alarm > 0 ? palette.alarm : palette.primary

    node.alarm = Math.max(0, node.alarm - dt)

    const alarmed = node.alarm > 0
    const warm = 196 + 30 * Math.sin(time * 3 + node.phase)

    pen.glow(x, y, size * (alarmed ? 4 : 3), color, 0.75 * fade)
    pen.disc(x, y, size * 0.8, alarmed ? `rgba(245,47,87,${fade})` : `rgba(255,${warm},60,${fade})`)
    if (node.ringed && q[2] > -0.2) {
      pen.ring(x, y, size * 1.7, `rgba(240,184,60,${0.8 * fade})`, 1.2)
    }
  })
}
