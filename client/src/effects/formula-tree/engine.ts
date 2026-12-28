import { createDeskPen, WARM } from '../core/desk'
import { clamp, mix } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createBreeder, depthOf, type Score, type Tree } from './model'
import type { FormulaTreeParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const TREE = { top: 27, height: 104 }
const CHART = { top: 156, height: 70, width: 286 }
const GENERATIONS = 24
/** 一代幾秒；最後一代停幾代的時間 */
const EACH = 1.1
const HOLD = 3
const DOTS = 14

interface Leaf {
  at: Point
  /** 用過去的數字是青色，常數是橘色 */
  color: string
}
interface Layout {
  nodes: { at: Point, name: string }[]
  leaves: Leaf[]
  /** 從下面的一頭到上面的一頭 */
  edges: [from: Point, to: Point][]
}

/** 葉子由左到右排開，其他的放在自己兩個分支的中間 */
function layOut(tree: Tree): Layout {
  const layout: Layout = { nodes: [], leaves: [], edges: [] }
  const step = TREE.height / Math.max(3, depthOf(tree))
  const count = (part: Tree): number => ('name' in part ? count(part.left) + count(part.right) : 1)
  const gap = Math.min(46, (WIDTH - 24) / count(tree))
  let next = WIDTH / 2 - gap * (count(tree) - 1) / 2

  const place = (part: Tree, depth: number): Point => {
    const y = TREE.top + depth * step

    if (!('name' in part)) {
      const at: Point = [next, y]

      next += gap
      layout.leaves.push({ at, color: 'feature' in part ? WARM.cyan : WARM.orange })

      return at
    }

    const [left, right] = [place(part.left, depth + 1), place(part.right, depth + 1)]
    const at: Point = [(left[0] + right[0]) / 2, y]

    layout.edges.push([left, at], [right, at])
    layout.nodes.push({ at, name: part.name })

    return at
  }

  place(tree, 0)

  return layout
}

function drawTree(pen: Pen, { nodes, leaves, edges }: Layout, time: number) {
  edges.forEach(([from, to], i) => {
    const k = (time * 0.7 + i * 0.37) % 1

    pen.line(from, to, translucent(WARM.amber, 0.45), 1)
    pen.disc(mix(from[0], to[0], k), mix(from[1], to[1], k), 1.5, '#ffffff')
  })

  for (const { at: [x, y], color } of leaves) {
    pen.glow(x, y, 9, color, 0.5)
    pen.disc(x, y, 3.4, color)
  }

  for (const { at: [x, y], name } of nodes) {
    pen.disc(x, y, 8, '#0b0805')
    pen.ring(x, y, 8, WARM.amber, 1.4)
    pen.text(name, x, y + 3, { size: name.length > 1 ? 7 : 10.5, color: WARM.amber, align: 'center', weight: 800 })
  }
}

interface Generation extends Score {
  others: Score[]
}

/** 下面兩條線：調過的日子越猜越準，沒看過的日子沒有跟著變好 */
function drawScores(pen: Pen, history: readonly Generation[], labels: NonNullable<FormulaTreeParams['labels']>) {
  const zero = CHART.top + CHART.height * 0.78
  const toX = (turn: number) => turn / (GENERATIONS - 1) * CHART.width
  const toY = (score: number) => clamp(zero - score * CHART.height * 1.4, CHART.top, CHART.top + CHART.height)

  pen.line([0, zero], [CHART.width, zero], 'rgba(255,255,255,.18)', 1)
  history.forEach(({ others }, turn) => {
    for (const { fresh } of others) pen.disc(toX(turn), toY(fresh), 0.9, 'rgba(255,255,255,.28)')
  })

  for (const [key, color] of [['tuned', WARM.amber], ['fresh', WARM.red]] as const) {
    const path = history.map((turn, i): Point => [toX(i), toY(turn[key])])
    const [x, y] = path[path.length - 1]
    const label = labels[key]

    if (path.length > 1) pen.poly(path, color, 1.8)
    pen.glow(x, y, 11, color, 0.8)
    pen.disc(x, y, 2.6, color)
    pen.text(history[history.length - 1][key].toFixed(2), WIDTH, y + 3, { color, align: 'right', weight: 800 })
    if (label) pen.text(label, x < 60 ? x + 8 : x - 8, y - 6, { size: 8.4, color, align: x < 60 ? 'left' : 'right' })
  }
}

export default defineSketch<FormulaTreeParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 14)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const link = clamp(initial.link ?? 0.12, 0, 0.6)
  let breeder = createBreeder(random, link)
  let layout = layOut(breeder.best().tree)
  let history: Generation[] = []
  let time = 0
  let clock = 0
  const record = () => {
    const { tree, tuned, fresh } = breeder.best()

    layout = layOut(tree)
    history.push({ tuned, fresh, others: breeder.others(DOTS) })
  }

  record()

  return {
    design: READOUT,
    settle: 9,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed
      clock += dt * speed

      if (clock > EACH) {
        clock = history.length < GENERATIONS ? 0 : clock

        if (history.length < GENERATIONS) {
          breeder.breed()
          record()
        } else if (clock > EACH * HOLD) {
          clock = 0
          breeder = createBreeder(random, link)
          history = []
          record()
        }
      }

      drawTree(pen, layout, time)
      drawScores(pen, history, labels)
      if (labels.title) pen.text(fill(labels.title, { turn: history.length }), 0, 9, { color: WARM.dim })
      if (labels.score) pen.text(labels.score, 0, 150, { color: WARM.dim })
    },
  }
})
