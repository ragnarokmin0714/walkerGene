import { clamp, mix } from '../core/math'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTerminalPen } from '../core/terminal'
import { createCables } from './cables'
import { createGraph, type SphereGraph } from './graph'
import type { NeuralSphereParams } from './types'
import type { Pen } from '../core/pen'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const DEFAULT_FIT = { inset: 0, x: 0.46, y: 0.465 }
const TILT = 0.32
const LAYERS = 4
/** 線的三種顏色與基本透明度；越靠近觀眾的那幾層越亮 */
const TINTS = [['190,205,255', 0.62], ['110,130,250', 0.72], ['95,170,240', 0.62]] as const
const LAYER_ALPHA = [0.16, 0.3, 0.5, 0.78]

/** 每個節點旋轉、透視之後的位置，單位是球半徑 */
export interface Projection {
  x: Float32Array
  y: Float32Array
  z: Float32Array
}

interface Sphere {
  cx: number
  cy: number
  radius: number
  time: number
}

function projectNodes({ nodes }: SphereGraph, { x, y, z }: Projection, time: number) {
  const spin = time * 0.16
  const [cosA, sinA, cosT, sinT] = [Math.cos(spin), Math.sin(spin), Math.cos(TILT), Math.sin(TILT)]

  nodes.forEach(({ position: [px, py, pz] }, i) => {
    const turnedX = px * cosA + pz * sinA
    const turnedZ = -px * sinA + pz * cosA
    const depth = py * sinT + turnedZ * cosT
    const scale = 1 + depth * 0.06

    x[i] = turnedX * scale
    y[i] = (py * cosT - turnedZ * sinT) * scale
    z[i] = depth
  })
}

/** 依深度與顏色分批，同一批線一次畫完，兩千多條線也不會卡 */
function drawEdges({ ctx }: Pen, { edges }: SphereGraph, { x, y, z }: Projection, sphere: Sphere) {
  const { cx, cy, radius } = sphere
  const paths = Array.from({ length: LAYERS * TINTS.length }, () => new Path2D())

  for (const [i, j, tint] of edges) {
    const depth = (z[i] + z[j]) / 2
    const layer = clamp(Math.floor((depth + 1) / 2 * LAYERS), 0, LAYERS - 1)
    const path = paths[layer * TINTS.length + tint]

    path.moveTo(cx + x[i] * radius, cy + y[i] * radius)
    path.lineTo(cx + x[j] * radius, cy + y[j] * radius)
  }

  paths.forEach((path, i) => {
    const layer = Math.floor(i / TINTS.length)
    const [rgb, alpha] = TINTS[i % TINTS.length]

    ctx.strokeStyle = `rgba(${rgb},${alpha * LAYER_ALPHA[layer]})`
    ctx.lineWidth = layer > 1 ? 1.1 : 0.8
    ctx.stroke(path)
  })
}

/** 節點各自閃爍，最亮的一瞬間帶光暈 */
function drawNodes(pen: Pen, { nodes }: SphereGraph, { x, y, z }: Projection, sphere: Sphere) {
  const { cx, cy, radius, time } = sphere
  const back = new Path2D()
  const front = new Path2D()

  nodes.forEach(({ phase, size: weight }, i) => {
    const twinkle = 0.5 + 0.5 * Math.sin(time * 2.6 * weight + phase)
    const size = (z[i] > 0 ? 1.5 : 0.9) + weight * 0.5 + twinkle * 0.7
    const path = z[i] > -0.1 ? front : back

    path.rect(cx + x[i] * radius - size / 2, cy + y[i] * radius - size / 2, size, size)
    if (twinkle > 0.985 && z[i] > 0.1) {
      pen.glow(cx + x[i] * radius, cy + y[i] * radius, 9, '#aebcff', 0.8)
    }
  })

  pen.ctx.fillStyle = 'rgba(150,165,235,.45)'
  pen.ctx.fill(back)
  pen.ctx.fillStyle = 'rgba(232,238,255,.95)'
  pen.ctx.fill(front)
}

/** 沿著線跑的脈衝；到了節點就隨機挑下一條線 */
function drawPulses(pen: Pen, graph: SphereGraph, { x, y, z }: Projection, sphere: Sphere, dt: number, random: Random) {
  const { cx, cy, radius } = sphere

  for (const pulse of graph.pulses) {
    pulse.at += dt * pulse.speed

    if (pulse.at > 1) {
      pulse.at = 0
      pulse.edge = random.pick(graph.nodes[graph.edges[pulse.edge][1]].edges)
    }

    const [i, j] = graph.edges[pulse.edge]

    if (z[i] < 0) continue

    const headX = cx + mix(x[i], x[j], pulse.at) * radius
    const headY = cy + mix(y[i], y[j], pulse.at) * radius

    pen.line([cx + x[i] * radius, cy + y[i] * radius], [headX, headY], 'rgba(200,215,255,.8)', 1.4)
    pen.glow(headX, headY, 6, '#cfd9ff', 0.9)
  }
}

/** 神經球：上千個節點鋪成的球，脈衝在節點之間傳遞 */
export default defineSketch<NeuralSphereParams>(({ ctx, env, initial }) => {
  const { seed = 5, nodes: count = 1250, cables: cableOptions, fit = DEFAULT_FIT } = initial
  const random = createRandom(seed)
  const graph = createGraph(random, count)
  const projection: Projection = {
    x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count),
  }
  const cables = cableOptions && createCables(random, cableOptions.colors)
  const pen = createTerminalPen(ctx, env.fonts)
  let time = 0

  const frame = (view: StageView, dt: number) => {
    const width = view.width - fit.inset
    const radius = Math.min(width * fit.x, view.height * fit.y)
    const sphere = { cx: width * 0.5, cy: view.height * 0.5, radius, time: time += dt }

    cables?.step(dt, projection)
    pen.glow(sphere.cx, sphere.cy, radius * 1.25, '#1c2f6e', 0.38)
    projectNodes(graph, projection, time)
    ctx.globalCompositeOperation = 'lighter'
    drawEdges(pen, graph, projection, sphere)
    drawNodes(pen, graph, projection, sphere)
    drawPulses(pen, graph, projection, sphere, dt, random)
    ctx.globalCompositeOperation = 'source-over'

    const locate = (node: number): Point =>
      [sphere.cx + projection.x[node] * radius, sphere.cy + projection.y[node] * radius]

    cables?.draw(pen, dt, locate, cableOptions?.target ?? [view.width + 8, view.height * 0.2])
  }

  return { frame }
})
