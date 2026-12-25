import { ease } from '../core/math'
import { createPaperPen } from '../core/paper'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import * as draw from './draw'
import { BIG, createGraph, moveGraph, type Graph, type Lens } from './graph'
import type { FileGraphParams } from './types'
import type { Point } from '../core/types'

const DESIGN_HEIGHT = 457
const MIN_WIDTH = 525
/** 全部長出來要幾秒 */
const GROW = 7
/** 鏡頭依序去哪一團；-1 是退回來看全部 */
const TOUR = [-1, 1, -1, 2, 0, 3, -1]
const STAY = 5.5
const CLOSE_UP = 1.8
const FOLLOW = 0.7
const WHOLE = { x: 40, y: 5 }
const SIGNALS = 64

/** 鏡頭：平常看全部，每隔幾秒拉近看一個資料夾，再退回來 */
function createTour(random: Random, { clusters }: Graph) {
  const lens: Lens = { x: 0, y: 0, zoom: 1 }
  let stop = 0
  let active = -1
  let goal = 1
  const next = createTicker(STAY, () => {
    stop = (stop + 1) % TOUR.length
    goal = TOUR[stop] < 0 ? 1 : CLOSE_UP
    // 退回來的時候也有一個資料夾是亮的
    active = TOUR[stop] < 0 ? 1 + random.index(3) : TOUR[stop]
  })

  return {
    lens,
    /** 沒有拉近時不必框 */
    isClose: () => goal > 1,
    active: () => active,
    advance: (dt: number, isGrown: boolean) => {
      if (isGrown) next(dt)

      const target = active >= 0 && goal > 1 ? clusters[active] : WHOLE

      lens.x = ease(lens.x, target.x, dt, FOLLOW)
      lens.y = ease(lens.y, target.y, dt, FOLLOW)
      lens.zoom = ease(lens.zoom, goal, dt, FOLLOW)
    },
  }
}

/** 沿著連線跑的訊號，以及每隔一會兒停在哪個大檔案上 */
function createTraffic(random: Random, { nodes, links }: Graph) {
  const signals = Array.from({ length: SIGNALS }, () => ({ link: 0, progress: random.next(), pace: random.range(0.6, 1.6) }))
  let tip = 9
  const point = createTicker(1.5, () => {
    const found = Array.from({ length: 40 }, () => random.index(nodes.length)).find((i) => nodes[i].radius > BIG - 0.1)

    tip = found ?? tip
  })

  for (const signal of signals) signal.link = random.index(links.length)

  return {
    signals,
    tip: () => tip,
    advance: (dt: number) => {
      for (const signal of signals) {
        signal.progress += dt * signal.pace
        if (signal.progress <= 1) continue

        signal.progress = 0
        signal.link = random.index(links.length)
      }

      point(dt)
    },
  }
}

export default defineSketch<FileGraphParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 8)
  const pen = createPaperPen(ctx, env.fonts)
  const graph = createGraph(random, initial.links)
  const traffic = createTraffic(random, graph)
  const tour = createTour(random, graph)
  let time = 0
  let grown = 0

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, DESIGN_HEIGHT * width / height) : width,
    // 停用動態時直接看長好的樣子
    settle: GROW + 1,
    frame: ({ width, height }, dt) => {
      const { speed = 1, names = [], hub, files = [], zoom = '' } = params()
      const step = dt * speed
      const { lens } = tour

      time += step
      grown = Math.min(1, grown + step / GROW)
      tour.advance(step, grown >= 1)
      traffic.advance(step)

      const toScreen = (x: number, y: number): Point =>
        [width / 2 + (x - lens.x) * lens.zoom, height / 2 + (y - lens.y) * lens.zoom]

      moveGraph(graph, time, grown, toScreen)

      const active = tour.active()
      const frame: draw.Frame = { pen, graph, lens, hub: toScreen(14, 6), active, time, width, height }

      draw.drawLinks(frame)
      draw.drawSpokes(frame)
      draw.drawNodes(frame)
      draw.drawSignals(frame, traffic.signals)
      draw.drawRunners(frame)
      draw.drawHub(frame, hub)
      draw.drawNames(frame, names)
      draw.drawTip(frame, traffic.tip(), files)

      if (tour.isClose() && active >= 0) {
        const { x, y } = graph.clusters[active]
        const title = [zoom, `${Math.round(lens.zoom * 100)}%`, '·', names[active] ?? ''].join(' ').trim()

        draw.drawFocus(frame, toScreen(x, y), title)
      }

      draw.drawMap(frame)
    },
  }
})
