import { ease } from '../core/math'
import { createPageView, findOnPage, pageBoxes } from '../core/page-view'
import { defineSketch } from '../core/sketch'
import { createGuest } from './guest'
import { isNarrow } from './road'
import { createStamp } from './sole'
import { footLength, isDry, layTrail, type Step } from './trail'
import type { FootPrintsParams } from './types'
import type { Point } from '../core/types'

/** 走到畫面的這個高度就踩下去 */
const FRONT = 0.72

export default defineSketch<FootPrintsParams>(({ ctx, initial, params, redraw }) => {
  const { canvas } = ctx
  const listeners = new AbortController()
  const page = createPageView(canvas)
  const stamp = createStamp(ctx, initial.seed)
  const paintGuest = createGuest(canvas, stamp, listeners.signal)
  let steps: Step[] = []
  /** 每個腳印踩下去多少，0 到 1 */
  let pressed: number[] = []
  let laid = ''
  let dry: DOMRect[] = []
  let isStill = false

  /** 照現在的版面排腳印；踩到字的那幾步拿掉 */
  const lay = (width: number, height: number, length: number) => {
    const { path, narrow, avoid } = params()
    const points = (isNarrow(width) && narrow || path).map(([x, y]): Point => [x * width, y * height])

    dry = avoid ? pageBoxes(canvas, findOnPage(canvas, avoid)) : []
    steps = layTrail(points, () => length).filter((step) => !isDry(dry, step, length * 0.65))
  }

  // 動畫停住時，捲動還是要重畫，腳印才會留在紙上
  window.addEventListener('scroll', () => isStill && redraw(), { signal: listeners.signal, passive: true })

  return {
    settle: 0,
    dispose: () => listeners.abort(),
    frame: ({ width, height, ratio, still }, dt) => {
      const { top, height: total } = page()
      const length = footLength(width, params().size)
      const front = top + height * FRONT
      const key = `${width}x${Math.round(total)}`

      isStill = still
      if (key !== laid) {
        lay(width, total, length)
        pressed = steps.map(({ y }) => Number(y < front))
      }
      laid = key
      ctx.translate(0, -top)
      steps.forEach((step, i) => {
        const wanted = Number(step.y < front)

        // 要等前一步踩下去才輪到這一步；已經捲過頭的不必再等
        pressed[i] = still || step.y < top ? wanted : ease(pressed[i], wanted && (pressed[i - 1] ?? 1) > 0.5 ? 1 : wanted && pressed[i], dt, 0.07)
        if (step.y > top - length && step.y < top + height + length) {
          stamp(step, length * (1.35 - 0.35 * pressed[i]), pressed[i] * 0.86, length * ratio)
        }
      })
      if (!still) paintGuest({ length, top, ratio, dry }, dt)
    },
  }
})
