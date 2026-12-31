import { createDayPen, DAY } from '../core/daylight'
import { createLayer } from '../core/layer'
import { clamp, mix, smooth } from '../core/math'
import { bezier } from '../core/path'
import { createPen, translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { cluesOf, countKinds, createFan, OUTCOMES, type Clue } from './model'
import type { OutcomeFanParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [440, 440] as const
const KIND_COLORS = [DAY.violet, DAY.blue, DAY.teal, DAY.amber, DAY.pink, '#f0480f']
const EDGE = '#8f9be6'
/** 每個結果看幾秒；線從結果長到線索要幾秒 */
const [STAY, GROW] = [4.2, 1.1]
const FOOT = { y: 424, height: 5 }

/** 結果到線索之間的彎線：先平平地走，再轉向線索 */
function bendOf([x, y]: Point, clue: Clue): readonly [Point, Point, Point, Point] {
  return [[x, y], [mix(x, clue.x, 0.45), y], [mix(x, clue.x, 0.6), clue.y], [clue.x, clue.y]]
}

/** 整條彎線只畫前面 k 成 */
function trace(ctx: CanvasRenderingContext2D, bend: readonly [Point, Point, Point, Point], k: number) {
  const [a, b, c, d] = bend

  ctx.moveTo(...a)
  if (k >= 1) {
    ctx.bezierCurveTo(...b, ...c, ...d)

    return
  }

  for (let i = 1; i <= 14; i++) {
    const at = i / 14 * k

    ctx.lineTo(bezier(at, [a[0], b[0], c[0], d[0]]), bezier(at, [a[1], b[1], c[1], d[1]]))
  }
}

/** 外圍挑幾個線索來寫名字，彼此離遠一點才不會疊字 */
function pickNamed(clues: readonly Clue[], count: number): Clue[] {
  const named: Clue[] = []

  for (const clue of clues) {
    if (named.length < count && clue.isRim && named.every(({ x, y }) => Math.abs(x - clue.x) > 70 || Math.abs(y - clue.y) > 15)) named.push(clue)
  }

  return named
}

export default defineSketch<OutcomeFanParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 9)
  const fan = createFan(random, initial.nodes ?? 260)
  const related = fan.outcomes.map((_, i) => cluesOf(fan, i))
  const named = pickNamed(fan.clues, (initial.names ?? []).length)
  const [edges, dots] = [createLayer(...DESIGN), createLayer(...DESIGN)]
  let time = 0
  let turn = -1

  const paintEdges = (layer: CanvasRenderingContext2D) => {
    layer.beginPath()
    fan.outcomes.forEach((outcome, i) => related[i].forEach((clue) => trace(layer, bendOf(outcome, clue), 1)))
    for (const clue of fan.clues) {
      if (!clue.isFromHub) continue

      layer.moveTo(...fan.hub)
      layer.quadraticCurveTo(mix(fan.hub[0], clue.x, 0.2), mix(fan.hub[1], clue.y, 0.55), clue.x, clue.y)
    }
    layer.strokeStyle = translucent(EDGE, 0.3)
    layer.lineWidth = 0.7
    layer.stroke()
  }

  const paintDots = (layer: CanvasRenderingContext2D) => {
    const brush: Pen = createPen(layer, { font: env.fonts.sans, size: 9, color: DAY.ink, glow: [[0.3, '88'], [0.6, '22']] })

    for (const { x, y, radius, kind } of fan.clues) {
      brush.disc(x, y, radius + 1, DAY.card)
      brush.disc(x, y, radius, KIND_COLORS[kind])
    }
  }

  const drawNames = (names: readonly string[]) => names.forEach((name, i) => {
    const clue = named[i]

    if (!clue) return

    const isLeft = clue.x < 200
    const x = clue.x + (isLeft ? -1 : 1) * (clue.radius + 4)

    pen.text(name, x, clue.y + 3, { size: 8.5, color: DAY.dim, align: isLeft ? 'right' : 'left' })
  })

  const drawLinks = (picked: number, elapsed: number) => {
    const outcome = fan.outcomes[picked]
    const leave = clamp((STAY - elapsed) / 0.4)

    // 近的先到、遠的後到
    ctx.beginPath()
    for (const clue of related[picked]) trace(ctx, bendOf(outcome, clue), smooth(clamp(elapsed / GROW * 1.5 - clue.x / 800)))
    ctx.strokeStyle = translucent(DAY.pink, 0.55 * leave)
    ctx.lineWidth = 1
    ctx.stroke()
  }

  const drawOutcomes = (names: readonly string[], picked: number) => fan.outcomes.forEach(([x, y], i) => {
    const name = names[i] ?? ''
    const isPicked = i === picked

    if (isPicked) {
      const width = pen.widthOf(name, { size: 11.5, weight: 800 }) + 14

      pen.glow(x, y, 20, DAY.pink, 0.55)
      pen.ring(x, y, 9.5, DAY.pink, 2)
      if (name) pen.box([x + 14, y - 10, width, 20], { fill: DAY.card, stroke: DAY.pink, radius: 5 })
    }
    pen.disc(x, y, isPicked ? 7 : 6, '#55a81c')
    pen.text(name, x + (isPicked ? 21 : 12), y + 4, { size: isPicked ? 11.5 : 9.5, weight: isPicked ? 800 : 600 })
  })

  /** 底下一條：有關的線索各是哪一種 */
  const drawKinds = (links: string, picked: number) => {
    const clues = related[picked]
    let x = 0

    pen.text(fill(links, { count: clues.length }), 0, FOOT.y - 7, { weight: 700, size: 10.5 })
    countKinds(clues).forEach((count, i) => {
      const width = DESIGN[0] * count / clues.length

      pen.rect(x, FOOT.y, Math.max(0, width - 1.5), FOOT.height, KIND_COLORS[i])
      x += width
    })
  }

  return {
    design: DESIGN,
    settle: GROW + 0.6,
    frame: ({ ratio }, dt) => {
      const { speed = 1, outcomes = [], hub = '', names = [], links, onPick } = params()

      time += dt * speed

      const now = Math.floor(time / STAY)
      // 一次跳兩個，才不會只是由上往下一個一個點
      const picked = (3 + now * 5) % OUTCOMES

      if (now !== turn) {
        turn = now
        onPick?.({ index: picked, count: related[picked].length, kinds: countKinds(related[picked]) })
      }

      ctx.drawImage(edges('edges', ratio, paintEdges), 0, 0, ...DESIGN)
      drawLinks(picked, time % STAY)
      ctx.drawImage(dots('dots', ratio, paintDots), 0, 0, ...DESIGN)
      drawNames(names)
      pen.disc(...fan.hub, 8, DAY.violet)
      pen.text(hub, fan.hub[0] - 13, fan.hub[1] + 3.5, { align: 'right' })
      drawOutcomes(outcomes, picked)
      if (links) drawKinds(links, picked)
    },
  }
})
