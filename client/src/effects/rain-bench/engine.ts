import { createLayer } from '../core/layer'
import { clamp, ease, wave } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createBirds } from './birds'
import { paintBench, paintGround, paintSitter, paintUmbrella } from './figures'
import { HEIGHT, WIDTH } from './place'
import { createRain } from './rain'
import { growTree, paintTree, swayTree } from './tree'
import type { RainBenchParams } from './types'

export default defineSketch<RainBenchParams>(({ ctx, initial }) => {
  const { seed = 23 } = initial
  const random = createRandom(seed)
  const listeners = new AbortController()
  const rain = createRain(random)
  const tree = growTree(random)
  const birds = createBirds(random, tree)
  const scenery = createLayer(WIDTH, HEIGHT)
  let time = 0
  let wind = 0
  let shake = 0
  /** 滑鼠在這張圖的左邊還是右邊，-1 到 1；沒有滑鼠時風自己吹 */
  let pointer: number | null = null

  window.addEventListener('pointermove', ({ clientX, pointerType }) => {
    if (pointerType !== 'mouse') return

    const { left, width } = ctx.canvas.getBoundingClientRect()

    pointer = clamp((clientX - left) / width * 2 - 1, -1, 1)
  }, { signal: listeners.signal, passive: true })

  return {
    design: [WIDTH, HEIGHT],
    settle: 3,
    dispose: () => listeners.abort(),
    update: ({ shakes }, previous) => {
      if (shakes === previous.shakes) return

      shake = 1
      birds.startle()
      // 枝頭上的水一次抖下來
      for (const { level, end } of tree) if (level === 6 && random.next() < 0.5) rain.splash(end[0], end[1], 0, 1, 60)
    },
    frame: ({ ratio }, dt) => {
      time += dt
      wind = ease(wind, (pointer ?? 0.35) + wave(time * 0.5, 2) * 0.35, dt, 0.7)
      shake = ease(shake, 0, dt, 0.5)

      // 人會把傘往雨來的那一邊斜
      const lean = 0.1 - wind * 0.26 + wave(time * 1.4, 5) * 0.02

      rain.step(dt, wind, lean)
      birds.step(dt)
      swayTree(tree, time, wind, shake)
      rain.paint(ctx, wind, false)
      paintTree(ctx, tree)
      birds.paint(ctx)
      paintUmbrella(ctx, lean)
      ctx.drawImage(scenery(seed, ratio, (layer) => {
        paintGround(layer, createRandom(seed))
        paintBench(layer)
        paintSitter(layer)
      }), 0, 0, WIDTH, HEIGHT)
      rain.paint(ctx, wind, true)
    },
  }
})
