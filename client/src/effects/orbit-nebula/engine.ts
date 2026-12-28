import { UnsupportedError } from '../core/context'
import { clamp, TAU } from '../core/math'
import { createPen, translucent, type Pen } from '../core/pen'
import { createProbes } from '../core/probes'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createDust, createDustLayer, swingOf, type Star } from './dust'
import type { OrbitNebulaParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [640, 640] as const
const CENTER: Point = [320, 320]
const RADIUS = 262
const REACH = 258
const MAX_RATIO = 1.5
/** 軌道切成幾段；越靠近光點的那一段越亮 */
const STEPS = 72
const PIECES = 6
/** 金色那一層最右邊的星，拖著一條橫向的光 */
const LAST_GOLD = 5
const COLORS = ['#ffb48c', '#8fd8ff', '#ffc85c', '#7fe3c8', '#4fb4ff', '#ffd48a', '#9fb4ff', '#ff8fb8', '#a8e6cf', '#c4a6f5']

interface Orbit {
  radius: number
  /** 傾斜的兩個角度 */
  lean: number
  roll: number
  pace: number
  phase: number
}

const createOrbits = (random: Random, count: number): Orbit[] => Array.from({ length: count }, (_, i) => ({
  radius: random.range(0.68, 0.98),
  lean: random.range(0.25, 1.25) * (i % 2 ? 1 : -1),
  roll: Math.PI * i / count + random.range(-0.2, 0.2),
  pace: random.range(0.35, 0.8) * (random.next() < 0.5 ? -1 : 1),
  phase: random.range(0, TAU),
}))

function tryLayer(vertices: Float32Array<ArrayBuffer>) {
  try {
    return createDustLayer(vertices)
  } catch (error) {
    if (error instanceof UnsupportedError) return null
    throw error
  }
}

/** 三度空間的一點，跟著整片雲一起轉之後落在畫面的哪裡 */
function project([x, y, z]: readonly [number, number, number], time: number): Point {
  const { turn, roll } = swingOf(time)
  const across = x * Math.cos(turn) + z * Math.sin(turn)
  const near = 2.6 / (2.6 - (z * Math.cos(turn) - x * Math.sin(turn)))

  return [
    CENTER[0] + (across * Math.cos(roll) - y * Math.sin(roll)) * near * REACH,
    CENTER[1] - (across * Math.sin(roll) + y * Math.cos(roll)) * near * REACH,
  ]
}

function drawOrbit(pen: Pen, { radius, lean, roll, pace, phase }: Orbit, time: number) {
  const head = phase + time * pace
  const at = (back: number): Point => {
    const angle = head - Math.sign(pace) * back * TAU
    const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius * Math.cos(lean)]

    return project([x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll), Math.sin(angle) * radius * Math.sin(lean) * 0.6], time)
  }

  for (let piece = 0; piece < PIECES; piece++) {
    const each = STEPS / PIECES
    const points = Array.from({ length: each + 1 }, (_, i) => at((piece * each + i) / STEPS))

    pen.poly(points, `rgba(255,255,255,${0.92 * (1 - piece / PIECES) ** 1.7 + 0.05})`, 2.1 - piece * 0.22)
  }

  const [x, y] = at(0)

  pen.glow(x, y, 20, '#cfe6ff', 0.85)
  pen.disc(x, y, 3, '#ffffff')
}

function drawStars(pen: Pen, stars: readonly Star[], time: number) {
  stars.forEach(({ place, color, size }, i) => {
    const [x, y] = project(place, time)
    const light = 0.55 + 0.45 * Math.sin(time * (0.5 + i % 4 * 0.22) + i * 1.7)

    pen.glow(x, y, size * (1 + 0.35 * light), color, 0.55 * light + 0.2)
    pen.glow(x, y, size * 0.62, '#fff6e6', 0.85 * light)
  })
}

export default defineSketch<OrbitNebulaParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 8)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 11, color: '#ffffff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const { vertices, stars } = createDust(random, Math.round(clamp(initial.dust ?? 14000, 1000, 40000)))
  const layer = tryLayer(vertices)
  const orbits = createOrbits(random, Math.round(clamp(initial.orbits ?? 7, 0, 14)))
  const count = Math.round(clamp(initial.probes ?? 10, 0, 12))
  const drawProbes = createProbes(pen, random, { center: CENTER, radius: RADIUS, colors: COLORS, count })
  let time = 0

  return {
    design: DESIGN,
    dispose: layer?.dispose,
    frame: ({ width, height, ratio }, dt) => {
      const [left, top] = [(DESIGN[0] - width) / 2, (DESIGN[1] - height) / 2]

      time += dt * (params().speed ?? 1)
      ctx.globalCompositeOperation = 'lighter'
      if (layer) ctx.drawImage(layer.paint({ width, height, ratio: Math.min(ratio, MAX_RATIO) }, { time, reach: REACH }), left, top, width, height)
      drawStars(pen, stars, time)

      const [flareX, flareY] = project(stars[LAST_GOLD].place, time)

      pen.rect(flareX - 160, flareY - 0.6, 320, 1.2, translucent('#ffd48a', 0.5))
      for (const orbit of orbits) drawOrbit(pen, orbit, time)
      ctx.globalCompositeOperation = 'source-over'
      if (count) drawProbes(time, '#ffc85c')
    },
  }
})
