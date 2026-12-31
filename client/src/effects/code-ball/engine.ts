import { UnsupportedError } from '../core/context'
import { createDayPen, DAY } from '../core/daylight'
import { clamp, ease, TAU } from '../core/math'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { GROUP_COLORS, KIND_COLORS, LINK_COLORS } from './colors'
import { CAMERA, createBallLayer } from './layer'
import { createCode, nameFor, sizeOf, type Code } from './model'
import { createPills, type Seen } from './pills'
import type { CodeBallParams } from './types'
import type { Pen } from '../core/pen'

const [LOW, TALL, MIN_WIDTH] = [372, 600, 388]
/** 球的半徑是畫面高度的幾成 */
const REACH = 0.457
/** 一秒轉幾徑度；往觀眾這邊低頭多少 */
const [SPIN, TIP] = [0.1, 0.32]
/** 沒有指定時，照種類看幾秒、照群組看幾秒 */
const [BY_KIND, BY_GROUP] = [9, 6]
const MAX_RATIO = 1.75
/** 圖例最多列幾群 */
const LISTED = 8

/** 繞著直的軸轉 spin，再往前低頭；一欄一欄排成 3 × 3 */
function turnFor(spin: number): number[] {
  const [cosY, sinY, cosP, sinP] = [Math.cos(spin), Math.sin(spin), Math.cos(TIP), Math.sin(TIP)]

  return [cosY, sinY * sinP, -sinY * cosP, 0, cosP, sinP, sinY, -cosY * sinP, cosY * cosP]
}

function tryLayer(code: Code) {
  try {
    return createBallLayer(code)
  } catch (error) {
    if (error instanceof UnsupportedError) return null
    throw error
  }
}

/** 沒有 WebGL 時只畫朝著觀眾的點，不畫線 */
function drawPlain(pen: Pen, { nodes }: Code, seen: (node: number) => Seen, colorOf: (node: number) => string | null) {
  nodes.forEach((node, i) => {
    const [x, y, z] = seen(i)
    const color = colorOf(i)

    if (z > 0 && color) pen.disc(x, y, sizeOf(node) * 2, color)
  })
}

/** 左上角的圖例：每一種點，或人最多的幾群 */
function drawLegend(pen: Pen, title: string, rows: readonly (readonly [string, string])[]) {
  const width = Math.max(pen.widthOf(title, { size: 10, weight: 700 }), ...rows.map(([name]) => pen.widthOf(name) + 16)) + 20
  const top = title ? 22 : 6

  pen.box([0, 0, width, top + rows.length * 16 + 6], { fill: 'rgba(255,255,255,.92)', stroke: DAY.line, radius: 6 })
  pen.text(title, 10, 16, { size: 10, weight: 700 })
  rows.forEach(([name, color], i) => {
    pen.disc(13, top + 8 + i * 16, 3.6, color)
    pen.text(name, 23, top + 11.5 + i * 16)
  })
}

/** 人最多的幾群，各用一個類別的名字來叫，後面寫有幾個 */
function nameGroups(random: Random, sizes: readonly number[]) {
  const biggest = sizes.map((size, group) => ({ size, group })).sort((a, b) => b.size - a.size).slice(0, LISTED)
  const names = new Set<string>()

  while (names.size < biggest.length) names.add(nameFor(random, 1))

  return [...names].map((name, i) => [`${name} (${biggest[i].size})`, GROUP_COLORS[biggest[i].group % GROUP_COLORS.length]] as const)
}

export default defineSketch<CodeBallParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 9)
  const code = createCode(random, initial.nodes ?? 5000)
  const layer = tryLayer(code)
  const names = nameGroups(random, code.sizes)
  let time = 0
  let byGroup = Number(initial.by === 'group')
  let reach = LOW * REACH
  let center: readonly [number, number] = [0, 0]
  let turn = turnFor(0)

  const seen = (node: number): Seen => {
    const [x, y, z] = code.nodes[node].at
    const depth = turn[2] * x + turn[5] * y + turn[8] * z
    const near = reach * CAMERA / (CAMERA - depth)

    return [center[0] + (turn[0] * x + turn[3] * y + turn[6] * z) * near, center[1] - (turn[1] * x + turn[4] * y + turn[7] * z) * near, depth]
  }
  const isShown = (node: number) => !params().hidden?.includes(code.nodes[node].kind)
  const colorOf = (node: number) => {
    const { kind, group } = code.nodes[node]

    if (!isShown(node)) return null

    return byGroup > 0.5 ? GROUP_COLORS[group % GROUP_COLORS.length] : KIND_COLORS[kind]
  }
  const pills = createPills(random, code, seen, isShown)

  return {
    // 畫面愈大，球跟著變大，名字和圖例的字不跟著放大
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, clamp(height, LOW, TALL) * width / height) : width,
    settle: 5,
    dispose: layer?.dispose,
    frame: ({ width, height, ratio, still }, dt) => {
      const { speed = 1, by, hidden = [], hiddenLinks = [], zoom = 1, labels: { kinds = [], groups = '' } = {} } = params()
      const size = Math.min(width, height) * REACH
      const isByGroup = by ? by === 'group' : time % (BY_KIND + BY_GROUP) > BY_KIND

      time += dt * speed
      byGroup = still ? Number(isByGroup) : ease(byGroup, Number(isByGroup), dt, 0.25)
      reach = still ? size * zoom : ease(reach, size * zoom, dt, 0.2)
      // 太寬的時候往右讓一點，左上角才放得下圖例
      center = [width / 2 + clamp((width - MIN_WIDTH) / 3, 0, 26), height / 2]
      turn = turnFor(time * SPIN % TAU)
      pills.advance(dt * speed)

      if (layer) {
        const image = layer.paint({ width, height, ratio: Math.min(MAX_RATIO, ratio) }, {
          turn, reach, center, byGroup, shown: KIND_COLORS.map((_, i) => Number(!hidden.includes(i))),
          shownLinks: LINK_COLORS.map((_, i) => Number(!hiddenLinks.includes(i))),
        })

        ctx.drawImage(image, 0, 0, width, height)
      } else {
        drawPlain(pen, code, seen, colorOf)
      }

      pills.draw(pen, kinds, width)
      if (kinds.length) drawLegend(pen, isByGroup ? groups : '', isByGroup ? names : kinds.map((name, i) => [name, KIND_COLORS[i]] as const))
    },
  }
})
