import { createDeskPen, WARM } from '../core/desk'
import { createBitmap } from '../core/layer'
import { clamp, ease, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker, warmUp } from '../core/ticker'
import { createBook, depthAt, SHOWN } from './model'
import type { BookHeatParams } from './types'

const DESIGN = [388, 340] as const
const CHART = { left: 0, right: 316, top: 22, bottom: 332 }
const PITCH = (CHART.right - CHART.left) / SHOWN
const LEVELS = 120
const EVERY = 0.42
/** 熱圖每一欄多出來的底：平常也有零星的單子 */
const HAZE = 0.05

export default defineSketch<BookHeatParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const random = createRandom(initial.seed ?? 9)
  const { moments, next } = createBook(random, initial.walls ?? 3)
  const grain = Array.from({ length: LEVELS * 7 }, () => random.next())
  const bitmap = createBitmap(SHOWN + 1, LEVELS)
  /** 熱圖畫的是哪一段價格；要比看得到的範圍大一點 */
  const span = { low: 0, high: 0 }
  const range = { low: 0, high: 0 }
  let picture: HTMLCanvasElement
  let sinceLast = 1

  const extent = (): readonly [number, number] => {
    const bars = moments.map(({ bar }) => bar)
    const [low, high] = [Math.min(...bars.map((bar) => bar.low)), Math.max(...bars.map((bar) => bar.high))]
    const room = (high - low) * 0.14 + 1

    return [low - room, high + room]
  }

  const heat = () => {
    const [low, high] = extent()

    span.low = Math.min(low, range.low || low) - 1
    span.high = Math.max(high, range.high) + 1
    picture = bitmap((i, pixels, at) => {
      const [column, row] = [i % (SHOWN + 1), Math.floor(i / (SHOWN + 1))]
      const moment = moments[column]
      const price = mix(span.high, span.low, (row + 0.5) / LEVELS)
      const value = moment ? depthAt(moment.queues, price) + HAZE * grain[(row * 3 + column * 5) % grain.length] : 0

      pixels[at] = clamp(value * 2.2) * 255
      pixels[at + 1] = clamp(value * 1.35 - 0.22) * 225
      pixels[at + 2] = clamp(value * 1.2 - 0.75) * 190
      pixels[at + 3] = clamp(value * 1.7 + 0.05) * 255
    })
  }

  const advance = createTicker(EVERY, () => {
    next()
    heat()
    sinceLast = 0
  })
  const toY = (price: number) => mix(CHART.bottom, CHART.top, (price - range.low) / (range.high - range.low))
  const xOf = (i: number, shift: number) => CHART.right - (moments.length - i - 0.5 + shift) * PITCH

  const drawBars = (shift: number) => {
    moments.forEach(({ bar: { open, high, low, close } }, i) => {
      const x = xOf(i, shift)
      const color = close >= open ? '#fff6e4' : '#c9853a'
      const [top, bottom] = [toY(Math.max(open, close)), toY(Math.min(open, close))]

      pen.line([x, toY(high)], [x, toY(low)], color, 1)
      pen.rect(x - PITCH * 0.34, top, PITCH * 0.68, Math.max(1, bottom - top), color)
    })
  }

  /** 撞上牆的地方標出來：擋下是綠的，吃光是紅的 */
  const drawEvents = (shift: number, held: string, broken: string) => {
    let lastX = -99

    moments.forEach(({ event }, i) => {
      if (!event) return

      const [x, y] = [xOf(i, shift), toY(event.price)]
      const color = event.isBroken ? WARM.red : WARM.green

      pen.ring(x, y, 4.2, color, 1.4)
      if (i === moments.length - 1) pen.glow(x, y, 20, color, clamp(1 - sinceLast / 0.8))
      // 字太擠就只留圈圈
      if (x - lastX < 46) return
      lastX = x
      pen.text(event.isBroken ? broken : held, x, y - 8, { align: 'center', size: 9, color, weight: 800 })
    })
  }

  /** 右邊：現在每個價格各排了多少 */
  const drawQueue = (label: string) => {
    const { queues, bar } = moments[moments.length - 1]
    const step = (CHART.bottom - CHART.top) / 60

    for (let i = 0; i < 60; i++) {
      const y = CHART.top + i * step
      const price = mix(range.high, range.low, (i + 0.5) / 60)
      const width = clamp(depthAt(queues, price) / 1.2 + 0.03) * 58

      pen.rect(CHART.right + 10, y + 0.5, width, step - 1, price > bar.close ? 'rgba(255,140,46,.75)' : 'rgba(255,194,74,.75)')
    }

    pen.text(label, DESIGN[0], 12, { align: 'right', color: WARM.dim })
    pen.line([CHART.left, toY(bar.close)], [DESIGN[0], toY(bar.close)], 'rgba(246,240,232,.55)', 1, [3, 3])
  }

  warmUp(SHOWN + 30, next)
  ;[range.low, range.high] = extent()
  heat()

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const { speed = 1, labels: { scale = '', held = '', broken = '', queue = '' } = {} } = params()

      sinceLast += dt * speed

      const shift = advance(dt * speed)
      const [low, high] = extent()

      range.low = still ? low : ease(range.low, low, dt, 0.4)
      range.high = still ? high : ease(range.high, high, dt, 0.4)
      pen.text(scale, 0, 12, { color: WARM.orange })
      pen.clip([CHART.left, CHART.top, CHART.right - CHART.left, CHART.bottom - CHART.top], () => {
        const [top, bottom] = [toY(span.high), toY(span.low)]
        const left = xOf(0, shift) - PITCH / 2

        ctx.imageSmoothingEnabled = false
        ctx.drawImage(picture, left, top, PITCH * (SHOWN + 1), bottom - top)
        drawBars(shift)
        drawEvents(shift, held, broken)
      })
      drawQueue(queue)
    },
  }
})
