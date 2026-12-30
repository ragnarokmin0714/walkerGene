import { createCover, loadPicture } from '../core/picture'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { breakPane, createPiecePainter, FALL, JOIN, type Pane } from './pieces'
import type { SmashGlassParams } from './types'
import type { Point } from '../core/types'

/** 還沒有人敲過時，每隔幾秒自己碎一次 */
const RESTLESS = 7.5

export default defineSketch<SmashGlassParams>(({ ctx, initial, params, redraw }) => {
  const random = createRandom(initial.seed ?? 12)
  const paint = createPiecePainter(ctx)
  const images: HTMLImageElement[] = []
  const cover = createCover()
  let falling: Pane[] = []
  /** 第一張照片由碎片拼起來；拼好了就是 null */
  let joining: Pane | 'waiting' | null = 'waiting'
  let current = 0
  let still = false
  let touched = false
  let idle = 0
  /** 照片還沒載好、還沒拼好時敲的那一下，等好了再補 */
  let pending: SmashGlassParams['hit'] | null = null
  let size: Point = [0, 0]

  const smash = (point: Point, to = (current + 1) % images.length) => {
    if (images.length < 2 || joining) return

    if (!still) falling = [...falling.slice(-2), breakPane(images[current], size, point, random)]
    current = to
    idle = 0
    params().onReveal?.(current)
    redraw()
  }

  const smashAt = ([x, y]: Point = [random.range(0.25, 0.75), random.range(0.25, 0.75)], to?: number) =>
    smash([size[0] * x, size[1] * y], to)

  Promise.all(initial.pictures.map(loadPicture)).then((loaded) => {
    images.push(...loaded)
    redraw()
  }, () => undefined)

  return {
    settle: 0,
    update: ({ hit }, previous) => {
      if (!hit || hit === previous.hit) return

      touched = true
      if (images.length && !joining) smashAt(hit.at, hit.to)
      else pending = hit
    },
    frame: (view, dt) => {
      const [left, top, wide, tall] = params().frame
      const [width, height] = [wide * view.width, tall * view.height]
      const { ratio } = view

      size = [width, height]
      still = view.still
      if (!images.length) return

      ctx.translate(left * view.width, top * view.height)

      if (still) joining = null
      if (joining === 'waiting') joining = breakPane(images[0], size, [width / 2, height / 2], random)
      if (joining) {
        joining.time += dt
        paint.joining(joining, size, ratio)
        if (joining.time > JOIN + 0.3) joining = null

        return
      }

      if (pending) {
        const { at, to } = pending

        pending = null
        smashAt(at, to)
      }
      idle += dt
      if (!touched && !still && idle > RESTLESS) smashAt()
      ctx.drawImage(cover(images[current], Math.round(width * ratio), Math.round(height * ratio)), 0, 0, width, height)
      falling = still ? [] : falling.filter(({ time }) => time < FALL)
      for (const pane of falling) {
        pane.time += dt
        paint.falling(pane, size, ratio)
      }
    },
  }
})
