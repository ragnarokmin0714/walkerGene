import { DAY } from '../core/daylight'
import { clamp } from '../core/math'
import { createTicker } from '../core/ticker'
import { KIND_COLORS } from './colors'
import { nameFor, type Code } from './model'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'

/** 一個點在畫面上的位置；z 愈大離觀眾愈近 */
export type Seen = readonly [x: number, y: number, z: number]

interface Pill {
  node: number
  name: string
  age: number
  /** 放大的那一個：畫成大圓，名字放在旁邊的方框裡 */
  isBig: boolean
}

/** 幾秒跳出一個名字、停留幾秒、第幾個是放大的 */
const [EVERY, STAY, BIG] = [0.85, 4.6, 5]
const HEIGHT = 17

/** 輪流跳出來的名字；挑的時候避開背面、邊緣，也不和別的名字疊在一起 */
export function createPills(random: Random, { nodes }: Code, seen: (node: number) => Seen, isShown: (node: number) => boolean) {
  let pills: Pill[] = []
  let made = 0

  const fits = (node: number, isBig: boolean) => {
    const [x, y, z] = seen(node)

    return isShown(node) && z > 0.25 && (!isBig || nodes[node].degree > 4) &&
      pills.every((other) => {
        const [left, top] = seen(other.node)

        return Math.abs(left - x) > 120 || Math.abs(top - y) > 26
      })
  }

  const add = () => {
    const isBig = made % BIG === 1
    const node = Array.from({ length: 60 }, () => random.index(nodes.length)).find((i) => fits(i, isBig))

    made++
    if (node !== undefined) pills.push({ node, name: nameFor(random, nodes[node].kind), age: 0, isBig })
  }
  const next = createTicker(EVERY, add)

  const drawPill = (pen: Pen, { node, name }: Pill, kinds: readonly string[], right: number) => {
    const [spot, y] = seen(node)
    const { kind } = nodes[node]
    const [strong, weak] = [{ size: 9.5, weight: 700 }, { size: 9, weight: 500 }]
    const long = pen.widthOf(name, strong)
    const width = long + pen.widthOf(kinds[kind] ?? '', weak) + 29
    // 靠右邊的點，牌子往左讓，字才不會被切掉
    const x = Math.min(spot, right - width + 8)

    pen.box([x - 9, y - HEIGHT / 2, width, HEIGHT], { fill: 'rgba(255,255,255,.95)', stroke: DAY.line, radius: HEIGHT / 2 })
    pen.disc(x, y, 3, KIND_COLORS[kind])
    pen.text(name, x + 8, y + 3.3, { ...strong, color: DAY.ink })
    pen.text(kinds[kind] ?? '', x + 14 + long, y + 3.1, { ...weak, color: DAY.dim })
  }

  const drawBig = (pen: Pen, { node, name }: Pill, right: number) => {
    const [x, y] = seen(node)
    const width = pen.widthOf(name, { size: 10, weight: 600 }) + 20

    const left = x + width + 11 > right ? x - width - 10 : x + 6

    pen.box([left, y - 9, width + 4, 18], { fill: DAY.card, stroke: DAY.line, radius: 3 })
    pen.text(name, left + (left > x ? 12 : 8), y + 3.5, { size: 10 })
    pen.disc(x, y, 14, DAY.card)
    pen.disc(x, y, 12.4, KIND_COLORS[nodes[node].kind])
  }

  return {
    advance: (dt: number) => {
      next(dt)
      for (const pill of pills) pill.age += dt
      pills = pills.filter(({ age, node }) => age < STAY && seen(node)[2] > -0.1 && isShown(node))
    },
    draw: (pen: Pen, kinds: readonly string[], right: number) => {
      for (const pill of pills) {
        pen.ctx.globalAlpha = clamp(Math.min(pill.age / 0.25, (STAY - pill.age) / 0.6))
        if (pill.isBig) drawBig(pen, pill, right)
        else drawPill(pen, pill, kinds, right)
      }

      pen.ctx.globalAlpha = 1
    },
  }
}
