import { clamp, smooth, TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createSprite, WALKER } from '../core/sprites'
import { createThreads } from './threads'
import { createWheel, WHEEL } from './wheel'
import type { PaperWheelParams } from './types'

const WIDTH = 540
/** 輪子的中心在畫面左邊外面，只看得到右半圈 */
const CENTER_X = -50
/** 整圈置中時，正方形的邊長 */
const WHOLE = 740
/** 印泥的硃砂色，整張紙上唯一的顏色 */
const SEAL = '#cf4a2c'
/** 一整圈有幾條路，路從哪裡開始 */
const ROADS = 84
const START = WHEEL.outer + WHEEL.ruler + 8
/** 行者每秒走多遠；一步幾秒 */
const WALK = 7
const STEP = 0.24
const PIXEL = 1.35
/** 每隔幾秒靠近看一次 */
const PEEK = 18
const SPIN = 0.022

/** 一整圈印滿字的紙輪：裡面一團線，外面一條條路，戴斗笠的行者沿著路往外走 */
export default defineSketch<PaperWheelParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 14)
  const pen = createPaperPen(ctx, env.fonts)
  const isWhole = initial.whole ?? false
  const drawWheel = createWheel(pen, random, { words: initial.words ?? [], isWhole }, (target) => createPaperPen(target, env.fonts))
  const drawThreads = createThreads(pen, random, Math.round(clamp(initial.lines ?? 170, 0, 320)), WHEEL.inner - 3)
  const walkers = WALKER.map((sprite) => createSprite(sprite, { pixel: PIXEL, color: SEAL, light: '#fff6ea' }))
  const roads = Array.from({ length: ROADS }, () => ({
    length: random.next() < 0.3 ? random.range(90, 200) : random.range(260, 420),
    width: random.next() < 0.2 ? 1.7 : 0.7,
    phase: random.next(),
  }))
  let time = 0
  let height = WIDTH

  const drawRoad = (index: number, angle: number, most: number) => {
    const { length, width, phase } = roads[index]
    const gap = length / Math.max(1, Math.min(most, Math.floor(length / 20)))

    ctx.save()
    ctx.rotate(angle)
    pen.line([START, 0], [START + length, 0], PAPER.ink, width)

    for (let i = 0; most > 0 && i * gap < length; i++) {
      const along = (i * gap + time * WALK + phase * gap) % length
      const pose = Math.floor(time / STEP + i + phase * 4) % 2

      walkers[pose](pen, START + along, 0.6, clamp(along / 16) * clamp((length - along) / 16))
    }

    ctx.restore()
  }

  return {
    design: (cssWidth, cssHeight) => {
      if (isWhole) return [WHOLE, height = WHOLE]

      height = WIDTH * clamp(cssHeight / (cssWidth || 1), 0.4, 1.5)

      return [WIDTH, height]
    },
    frame: ({ ratio, still, width: across, height: seen }, dt) => {
      const { speed = 1, walkers: most = 14 } = params()
      const step = dt * speed

      time += step

      const turn = time * SPIN
      const zoom = isWhole ? 1 : 1 + 0.24 * smooth(clamp(1.6 * Math.sin(time / PEEK * TAU) - 0.3))
      const [anchor, middle] = isWhole ? [WHOLE / 2, WHOLE / 2] : [WIDTH * 0.55, height * 0.52]
      const box = isWhole
        ? [(WHOLE - across) / 2, (WHOLE - seen) / 2, across, seen] as const
        : [0, (height - seen) / 2, WIDTH, seen] as const

      ctx.save()
      // 容器太長時設計稿放在中間，上下多出來的地方也要畫到
      pen.clip(box, () => {
        ctx.translate(anchor, middle)
        ctx.scale(zoom, zoom)
        if (!isWhole) ctx.translate(CENTER_X - anchor, 0)
        drawThreads(step, still)
        drawWheel(turn, ratio * zoom)

        for (let i = 0; i < ROADS; i++) {
          const angle = turn + TAU * i / ROADS

          if (isWhole || Math.cos(angle) > 0.3) drawRoad(i, angle, Math.round(most))
        }
      })
      ctx.restore()
    },
  }
})
