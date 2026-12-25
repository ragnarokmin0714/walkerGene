import { ASSETS } from '../core/assets'
import { clamp, ease, mix, perFrame } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createPlans, type Branch, type Plan } from './model'
import type { CapitalTreeParams } from './types'
import type { Point } from '../core/types'

type Model = ReturnType<typeof createPlans>['model']

const COLORS = [TONE.cyan, TONE.yellow, TONE.green, TONE.teal] as const
const MIXED = '#c9d4ea'
const WIDTH = 334
/** 樹根、最近的分岔、葉子各在多高 */
const TREE = { root: 18, near: 148, leaf: 156, from: 0.3 }
const BARS = { base: 222, height: 50, width: 8.6 }
const FOLLOW = perFrame(0.08)

const toX = (place: number): number => 8 + place * 318 / (ASSETS - 1)

/** 一段樹枝：先橫著走，再往下 */
interface Twig {
  corners: readonly [Point, Point, Point]
  share: number
}

/** 樹枝的粗細就是分到多少；回傳每一段，給流動的光點用 */
function drawTree(pen: ReadoutPen, { root }: Plan, groupOf: Model['groupOf']): Twig[] {
  const twigs: Twig[] = []
  const toY = ({ sides, distance }: Branch) => {
    if (!sides) return TREE.leaf

    return mix(TREE.near, TREE.root, (distance - TREE.from) / (root.distance - TREE.from || 1))
  }
  const colorOf = ({ items }: Branch) => {
    const group = groupOf(items[0])

    return items.every((item) => groupOf(item) === group) ? COLORS[group] : MIXED
  }

  const walk = (branch: Branch) => {
    for (const side of branch.sides ?? []) {
      const corners = [
        [toX(branch.x), toY(branch)], [toX(side.x), toY(branch)], [toX(side.x), toY(side)],
      ] as const
      const color = colorOf(side)
      const width = clamp(side.share * 9, 0.8, 6)

      pen.poly(corners, translucent(color, 0.22), width + 4)
      pen.poly(corners, color, width * 0.55 + 0.5)
      twigs.push({ corners, share: side.share })
      walk(side)
    }
  }

  walk(root)

  return twigs
}

/** 沿著樹枝往下流的光點，分到越多的地方越密 */
function drawDrops(pen: ReadoutPen, twigs: readonly Twig[], drops: Model['drops'], time: number) {
  twigs.forEach(({ corners: [start, turn, end], share }, twig) => {
    const count = clamp(Math.ceil(share * 12), 1, 7)
    const [across, down] = [Math.abs(turn[0] - start[0]), Math.abs(end[1] - turn[1])]

    for (let i = 0; i < count; i++) {
      const drop = drops[(twig * 7 + i) % drops.length]
      const at = (drop.start + i / count + time * 0.3 * drop.pace) % 1 * (across + down)

      if (at < across) pen.disc(mix(start[0], turn[0], at / across), start[1], 1.3, '#fff')
      else pen.disc(end[0], mix(turn[1], end[1], (at - across) / down), 1.3, '#fff')
    }
  })
}

/** 每一項分到多少；虛線是平均分配的話每項有多少 */
function drawBars(pen: ReadoutPen, { root }: Plan, shown: Float64Array, groupOf: Model['groupOf']) {
  const most = Math.max(...shown, 0.09)
  const even = BARS.base - 1 / ASSETS / most * BARS.height

  root.items.forEach((item, place) => {
    const x = toX(place)
    const height = shown[item] / most * BARS.height
    const color = COLORS[groupOf(item)]
    const fill = pen.ctx.createLinearGradient(0, BARS.base - height, 0, BARS.base)

    fill.addColorStop(0, '#e9fbff')
    fill.addColorStop(0.35, color)
    fill.addColorStop(1, translucent(color, 0.7))
    pen.line([x, TREE.leaf], [x, BARS.base - height], translucent(color, 0.25))
    pen.disc(x, TREE.leaf, 1.8, color)
    pen.rect(x - BARS.width / 2, BARS.base - height, BARS.width, Math.max(1, height), fill)
  })
  pen.line([0, even], [WIDTH, even], 'rgba(255,255,255,.7)', 1, [3, 3])
}

/** 四組各分到多少，寫在自己那一段的正下方 */
function drawGroups(pen: ReadoutPen, { root, groupShares }: Plan, groupOf: Model['groupOf'], names?: readonly string[]) {
  groupShares.forEach((share, group) => {
    const places = root.items.flatMap((item, place) => groupOf(item) === group ? [place] : [])
    const middle = toX((places[0] + places[places.length - 1]) / 2)
    const text = [names?.[group], `${Math.round(share * 100)}%`].filter(Boolean).join(' ')

    pen.text(text, clamp(middle, 34, 300), 233, { size: 8, color: COLORS[group], align: 'center', weight: 600 })
  })
}

export default defineSketch<CapitalTreeParams>(({ ctx, env, initial, params }) => {
  let time = 0
  let shown = new Float64Array(ASSETS).fill(1 / ASSETS)
  const { seed = 11 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createPlans(createRandom(seed))

  return {
    design: READOUT,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      time += step
      advance(step)

      const { plan, groupOf, drops } = model
      const top = toX(plan.root.x)

      drawDrops(pen, drawTree(pen, plan, groupOf), drops, time)
      shown = still ? plan.shares : shown.map((share, i) => ease(share, plan.shares[i], step, FOLLOW))
      drawBars(pen, plan, shown, groupOf)
      drawGroups(pen, plan, groupOf, labels.groups)
      pen.rect(top - 3.5, 2, 7, 12, '#fff')
      pen.disc(top, TREE.root, 4, TONE.yellow)
      pen.note(labels.title, 4, 11)
      if (labels.spread) {
        pen.note(`${labels.spread} ${plan.spread.toFixed(1)}`, WIDTH, 11, { color: TONE.yellow, align: 'right' })
      }
    },
  }
})
