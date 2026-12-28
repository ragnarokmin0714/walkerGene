import { UnsupportedError } from '../core/context'
import { createDeskPen, turnOf } from '../core/desk'
import { radians, type Vec3 } from '../core/earth'
import { clamp, mix, smooth } from '../core/math'
import { bezier } from '../core/path'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { TONE } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { along, createFibers, createPins, surface, TUBE, type Fiber, type Pin } from './geometry'
import { createTorusLayer, type TorusFrame } from './layer'
import type { FiberGroup, FiberTorusParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [440, 396] as const
const CENTER: Point = [238, 198]
const REACH = 88
/** 環往右轉開幾度，洞才看得到 */
const YAW = radians(46)
/** 環每秒轉幾徑度 */
const SPIN = 0.09
/** 每一組輪到幾秒；線送進來、亮起來、送出去各在第幾秒 */
const TURN = 3.6
const STAGE = { arrive: 0.7, light: 1, leave: 1.7, land: 2.4, fade: 3 }
/** 纖維很多，解析度到這裡就夠細 */
const MAX_RATIO = 1.75
const INPUT = { x: 0, top: 44, height: 48, tip: 74 }
const MOST = 8

type Turn = readonly number[]

/** 先往右轉開，再抬高或壓低鏡頭；一欄一欄排成 3 × 3 */
function turnFor(tilt: number): Turn {
  const [cosY, sinY, cosP, sinP] = [Math.cos(YAW), Math.sin(YAW), Math.cos(tilt), Math.sin(tilt)]

  return [cosY, sinY * sinP, -sinY * cosP, 0, cosP, sinP, sinY, -cosY * sinP, cosY * cosP]
}

/** 環外緣在某個方向上的位置（大約是個橢圓），線就接在這裡 */
const rim = (angle: number): Point => [
  CENTER[0] + Math.cos(angle) * REACH * (Math.cos(YAW) + TUBE) * 1.03,
  CENTER[1] + Math.sin(angle) * REACH * (1 + TUBE) * 1.03,
]

function tryLayer(fibers: readonly Fiber[], pins: readonly Pin[]) {
  try {
    return createTorusLayer(fibers, pins)
  } catch (error) {
    if (error instanceof UnsupportedError) return null
    throw error
  }
}

/** 沒有 WebGL 時只畫一部分的纖維，而且只畫朝著觀眾的那一面 */
function drawPlain(pen: Pen, fibers: readonly Fiber[], groups: readonly FiberGroup[], { turn, spin, active, glow }: TorusFrame) {
  const step = Math.ceil(fibers.length / 900)
  const seen = ([x, y, z]: Vec3): readonly [number, number, number] => [
    CENTER[0] + (turn[0] * x + turn[3] * y + turn[6] * z) * REACH,
    CENTER[1] - (turn[1] * x + turn[4] * y + turn[7] * z) * REACH,
    turn[2] * x + turn[5] * y + turn[8] * z,
  ]

  for (let i = 0; i < fibers.length; i += step) {
    const fiber = fibers[i]
    const isMine = fiber.group === active && glow > 0.3
    const points: Point[] = []

    for (let k = 0; k <= 8; k++) {
      const [u, v] = along(fiber, k / 8)
      const [x, y, z] = seen(surface(u + spin, v))
      const inner = seen(surface(u + spin, v, -TUBE))[2]

      if (z > inner) points.push([x, y])
    }

    if (points.length > 1) pen.poly(points, isMine ? groups[active].color : 'rgba(190,205,240,.3)', isMine ? 1.4 : 0.8)
  }
}

/** 一條從 from 飛到 to 的線，走到 k；前端有一顆光 */
function drawThread(pen: Pen, [fromX, fromY]: Point, [toX, toY]: Point, color: string, k: number, alpha: number) {
  const middle = (fromX + toX) / 2
  const at = (share: number): Point => [
    bezier(share, [fromX, middle, middle, toX]), bezier(share, [fromY, fromY, toY, toY]),
  ]
  const points = Array.from({ length: 23 }, (_, i) => at(k * i / 22))
  const [x, y] = points[points.length - 1]

  pen.poly(points, translucent(color, 0.9 * alpha), 1.6)
  pen.poly(points, translucent(color, 0.2 * alpha), 5)
  pen.glow(x, y, k < 1 ? 13 : 20, color, alpha)
  if (k < 1) pen.disc(x, y, 2.2, '#ffffff')
}

export default defineSketch<FiberTorusParams>(({ ctx, env, initial, params }) => {
  const groups = initial.groups.slice(0, MOST)
  const random = createRandom(initial.seed ?? 9)
  const pen = createDeskPen(ctx, env.fonts, TONE.text)
  const [fibers, pins] = [createFibers(random, groups), createPins(random, groups)]
  const layer = tryLayer(fibers, pins)
  const largest = Math.max(1, ...groups.map((group) => group.fibers))
  const tints = groups.map(({ color }): Vec3 => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255) as unknown as Vec3)
  /** 停用動態時停在線剛送出去的那一刻 */
  let time = env.motion ? 0 : STAGE.land

  /** 左邊一組一列：名稱、說明，以及它占多少纖維 */
  const drawInputs = (active: number) => {
    groups.forEach(({ name, note = '', color, fibers: count }, i) => {
      const y = INPUT.top + i * INPUT.height
      const isMine = i === active

      pen.text(name, INPUT.x, y, { size: 9.6, color: isMine ? '#ffffff' : TONE.text })
      pen.text(note, INPUT.x, y + 12, { size: 8.4, color: TONE.dim, weight: 400 })
      pen.rect(INPUT.x, y + 17, 62, 2, 'rgba(150,170,220,.18)')
      pen.rect(INPUT.x, y + 17, Math.max(2, 62 * count / largest), 2, translucent(color, isMine ? 1 : 0.6))
    })
  }

  const drawThreads = (active: number, age: number) => {
    const { color, result } = groups[active]
    const place = groups.length > 1 ? active / (groups.length - 1) : 0.5
    const alpha = 1 - clamp((age - STAGE.fade) / (TURN - STAGE.fade))
    const y = INPUT.top + active * INPUT.height - 3

    drawThread(pen, [INPUT.tip, y], rim(Math.PI + mix(0.62, -0.62, place)), color, smooth(clamp(age / STAGE.arrive)), alpha)
    if (age < STAGE.leave || !result) return

    const landed = smooth(clamp((age - STAGE.leave) / (STAGE.land - STAGE.leave)))
    const [x, top] = [DESIGN[0] - 2, 48]

    drawThread(pen, rim(-0.35), [x - 24, top + 8], color, landed, alpha)
    ctx.globalAlpha = alpha * landed
    ctx.font = `600 9.4px ${env.fonts.mono}`

    const width = ctx.measureText(result).width + 12

    pen.box([x - width, top - 14, width, 18], { stroke: color, fill: '#070b14', radius: 2 })
    pen.text(result, x - 6, top - 1.6, { align: 'right' })
    ctx.globalAlpha = 1
  }

  return {
    design: DESIGN,
    settle: 0,
    dispose: layer?.dispose,
    frame: ({ width, height, ratio }, dt) => {
      const { speed = 1, tilt = 12 } = params()

      time += dt * speed

      const active = turnOf(time, TURN, groups.length)
      const age = time % TURN
      const [left, top] = [(DESIGN[0] - width) / 2, (DESIGN[1] - height) / 2]
      const frame: TorusFrame = {
        time, active, spin: time * SPIN, turn: turnFor(radians(tilt)), reach: REACH,
        center: [CENTER[0] - left, CENTER[1] - top],
        tint: tints[active],
        glow: smooth(clamp((age - STAGE.arrive) / (STAGE.light - STAGE.arrive))) * (1 - smooth(clamp((age - STAGE.fade) / (TURN - STAGE.fade)))),
      }

      pen.glow(...CENTER, 220, '#22345f', 0.5)
      if (layer) ctx.drawImage(layer.paint({ width, height, ratio: Math.min(ratio, MAX_RATIO) }, frame), left, top, width, height)
      else drawPlain(pen, fibers, groups, frame)

      drawInputs(active)
      drawThreads(active, age)
    },
  }
})
