import { clamp, ease } from '../core/math'
import { createPaperPen } from '../core/paper'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import * as draw from './draw'
import { createStars, moveStars, type Lens, type Star } from './map'
import { drawStrip, listenStrip, STRIP } from './strip'
import type { CommitMapParams } from './types'
import type { Point } from '../core/types'

const DESIGN_HEIGHT = 500
const MIN_WIDTH = 400
/** 這麼寬的時候星星照原來的大小，再窄就跟著縮 */
const FULL_WIDTH = 860
const SMALLEST = 0.62
/** 從頭走到尾要幾秒 */
const PLAY = 9
/** 走完之後鏡頭輪流看：每一站幾秒、拉多近 */
const STAY = 5
const CLOSE_UP = 1.75
const FOLLOW = 0.6

/** 鏡頭：看完整張、拉近一團，再退回來，換下一團；有人指定就先看那一團 */
function createCamera(stars: readonly Star[]) {
  const lens: Lens = { x: 0, y: 0, zoom: 1 }
  let clock = 0

  return {
    lens,
    /** 兩站一輪：單數站拉近，雙數站退回來 */
    visiting: (): number => (Math.floor(clock / STAY) % 2 ? Math.floor(clock / STAY / 2) % stars.length : -1),
    advance: (dt: number, target: number, { isWandering, isStill }: { isWandering: boolean, isStill: boolean }) => {
      if (isWandering) clock += dt

      const { x, y } = stars[target] ?? { x: 0, y: 0 }
      const zoom = target < 0 ? 1 : CLOSE_UP
      const follow = (from: number, to: number) => (isStill ? to : ease(from, to, dt, FOLLOW))

      lens.x = follow(lens.x, x)
      lens.y = follow(lens.y, y)
      lens.zoom = follow(lens.zoom, zoom)
    },
  }
}

/** 滑鼠停在哪一團上；點下去就告訴外面 */
function listenStars(canvas: HTMLCanvasElement, find: (event: PointerEvent) => number, onSelect: (index: number) => void) {
  const listeners = new AbortController()
  const { signal } = listeners
  let pointed = -1

  canvas.addEventListener('pointermove', (event) => {
    pointed = event.pointerType === 'touch' ? -1 : find(event)
    canvas.style.cursor = pointed < 0 ? '' : 'pointer'
  }, { signal })
  canvas.addEventListener('pointerleave', () => {
    pointed = -1
  }, { signal })
  canvas.addEventListener('click', (event) => {
    const index = find(event as PointerEvent)

    if (index >= 0) onSelect(index)
  }, { signal })

  return { pointed: () => pointed, stop: () => listeners.abort() }
}

export default defineSketch<CommitMapParams>(({ ctx, env, initial, params, redraw }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const stars = createStars(createRandom(initial.seed ?? 8), initial.groups)
  const camera = createCamera(stars)
  let view = { width: 0, height: 0, scale: 1 }
  let now = 0
  let time = 0
  const at = ({ offsetX, offsetY }: PointerEvent): Point => [offsetX / view.scale, offsetY / view.scale]
  const strip = listenStrip(ctx.canvas, {
    at,
    top: () => view.height - STRIP,
    width: () => view.width,
    onMove: (next) => {
      now = next
      redraw()
    },
  })
  const starScale = () => clamp(view.width / FULL_WIDTH, SMALLEST, 1)
  const find = (event: PointerEvent): number => {
    const [x, y] = at(event)

    if (y > view.height - STRIP) return -1

    return stars.findIndex(({ dots: [core], spread }) =>
      core && Math.hypot(core.x - x, core.y - y) < Math.max(26, spread * starScale() * camera.lens.zoom))
  }

  const mouse = listenStars(ctx.canvas, find, (index) => params().onSelect?.(index))

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, DESIGN_HEIGHT * width / height) : width,
    dispose: () => {
      strip.stop()
      mouse.stop()
    },
    // 停用動態時直接看走完的樣子
    settle: PLAY + 0.5,
    frame: ({ width, height, scale, still }, dt) => {
      const all = params()
      const { speed = 1, focus = null } = all
      const step = dt * speed

      view = { width, height, scale }

      const room = { width, height: height - STRIP, scale: starScale() }

      time += step
      if (!strip.isBusy(dt)) now = Math.min(1, now + step / PLAY)

      const target = focus ?? (now < 1 ? -1 : camera.visiting())

      camera.advance(step, target, { isWandering: now >= 1 && focus === null && mouse.pointed() < 0, isStill: still })

      const { lens } = camera
      const toScreen = (x: number, y: number): Point =>
        [room.width / 2 + (x - lens.x) * lens.zoom, room.height / 2 + (y - lens.y) * lens.zoom]

      moveStars(stars, time, room, toScreen)

      const active = mouse.pointed() < 0 ? target : mouse.pointed()
      const frame: draw.Frame = {
        pen, stars, lens, hub: toScreen(0, 0), active, isAlone: active >= 0 && target >= 0, now, time, width, height: room.height,
      }

      pen.clip([0, 0, room.width, room.height], () => {
        draw.drawLinks(frame)
        draw.drawSpokes(frame)
        draw.drawDots(frame)
        draw.drawHub(frame, all.hub)
        draw.drawNames(frame)
        if (active >= 0 && active === target) draw.drawFocus(frame, toScreen(stars[active].x, stars[active].y), room.scale)
      })
      drawStrip(pen, all, { width, base: height - 19 }, {
        now,
        count: stars.reduce((total, { dots }) => total + dots.filter(({ born }) => born <= now).length, 0),
      })
    },
  }
})
