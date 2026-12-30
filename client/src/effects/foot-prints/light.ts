import { clamp, ease } from '../core/math'
import { createPageView, findOnPage, pageBoxes, watchPage } from '../core/page-view'
import { defineSketch } from '../core/sketch'
import { createGuest } from './guest'
import { DAWN, paintFold, paintLeg, paintSky } from './light-paint'
import { planRoad, type RoadPlan } from './plan'
import { frontOf, meets } from './road'
import { createStamp } from './sole'
import { footLength } from './trail'
import type { LightRoadParams } from './types'

/** 光每秒走幾段；捲過頭的時候趕上來的速度 */
const [PACE, RUSH] = [0.85, 5]
/** 燈關好了，光才射出來：先等這麼多段的時間 */
const HOLD = 0.35

interface Stop {
  element: Element
  /** 光走到第幾段會照到 */
  at: number
  /** 光碰不到的，等天亮到這個高度 */
  middle: number
}

export default defineSketch<LightRoadParams>(({ ctx, initial, params, redraw }) => {
  const { canvas } = ctx
  const listeners = new AbortController()
  const page = createPageView(canvas)
  const stamp = createStamp(ctx, initial.seed)
  const paintGuest = createGuest(canvas, stamp, listeners.signal)
  let plan: RoadPlan = { legs: [], steps: [], dry: [] }
  let laid = ''
  /** 每個腳印踩下去多少，0 到 1 */
  let pressed: number[] = []
  let stops: Stop[] = []
  /** 光走到第幾段、天亮到多高、燈關了多少 */
  let [progress, dawn, dusk] = [0, 0, 0]
  let isStill = false

  /** 關燈，從籤頁重新出發 */
  const start = () => {
    const { stops: wanted, onLight } = params()

    laid = ''
    progress = -HOLD
    dawn = page().top - DAWN
    dusk = 0
    stops = findOnPage(canvas, wanted).map((element) => ({ element, at: 0, middle: 0 }))
    for (const { element } of stops) onLight?.(element, false)
  }

  /** 版面變了就重新折路、排腳印；踩過的還是踩著 */
  const lay = (width: number, height: number, tab: DOMRect) => {
    plan = planRoad(canvas, params(), { width, height, tab })
    pressed = plan.steps.map(({ at }) => Number(at < progress))
    pageBoxes(canvas, stops.map(({ element }) => element)).forEach((box, i) => {
      stops[i].at = meets(plan.legs, box)
      stops[i].middle = box.top + Math.min(box.height / 2, 240)
    })
  }

  /** 光最遠只走到畫面下緣，往下捲才會繼續走；天跟在光的後面亮 */
  const advance = (top: number, bottom: number, total: number, dt: number) => {
    const front = frontOf(plan.legs, progress)
    const isDone = progress >= plan.legs.length
    const isWaiting = isDone || front > bottom

    if (!isWaiting) progress = Math.min(plan.legs.length, progress + dt * (progress > 0 && front < top ? RUSH : PACE))
    dusk = ease(dusk, 1, dt, 0.12)
    dawn = Math.max(dawn, ease(dawn, isWaiting ? (isDone ? total : bottom) + DAWN : front, dt, 0.8))
  }

  const reportLight = () => {
    stops = stops.filter(({ element, at, middle }) => {
      if (progress < at && dawn < middle) return true

      params().onLight?.(element, true)

      return false
    })
  }

  const paintRoad = (top: number, bottom: number) => plan.legs.slice(0, Math.ceil(Math.max(0, progress))).forEach((leg, i) => {
    if (leg.upper[0][1] > bottom + 100 || leg.lower[1][1] < top - 100) return

    const height = (leg.upper[0][1] + leg.lower[1][1]) / 2

    paintLeg(ctx, leg, clamp(progress - i), dusk * clamp((height - dawn) / DAWN / 2 + 0.5))
    if (i) paintFold(ctx, plan.legs[i - 1], leg, (progress - i) * 4)
  })

  start()
  // 動畫停住時，捲動和版面改變還是要重畫，路才會留在紙上
  window.addEventListener('scroll', () => isStill && redraw(), { signal: listeners.signal, passive: true })

  const unwatch = watchPage(canvas, () => isStill && redraw())

  return {
    settle: 0,
    dispose: () => {
      listeners.abort()
      unwatch()
    },
    update: ({ run }, previous) => {
      if (run !== previous.run) start()
    },
    frame: ({ width, height, ratio, still }, dt) => {
      const { top, height: total } = page()
      const [tab] = pageBoxes(canvas, findOnPage(canvas, params().from))

      isStill = still
      if (!tab) return

      const key = [width, total, tab.left, tab.bottom].map(Math.round).join()

      if (key !== laid) lay(width, total, tab)
      laid = key
      if (still) [progress, dawn, dusk] = [plan.legs.length, total + DAWN, 1]
      else advance(top, top + height, total, dt)
      reportLight()

      ctx.translate(0, -top)
      paintSky(ctx, new DOMRect(0, top, width, height), dawn, dusk)
      paintRoad(top, top + height)

      const length = footLength(width, params().size)

      plan.steps.forEach((step, i) => {
        const wanted = Number(step.at < progress)

        pressed[i] = still ? wanted : ease(pressed[i], wanted, dt, 0.07)
        if (step.y > top - step.length && step.y < top + height + step.length) {
          stamp(step, step.length * (1.35 - 0.35 * pressed[i]), pressed[i] * 0.88, length * ratio)
        }
      })
      if (!still) paintGuest({ length, top, ratio, dry: plan.dry }, dt)
    },
  }
})
