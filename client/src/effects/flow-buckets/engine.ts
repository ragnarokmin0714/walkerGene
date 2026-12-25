import { clamp, ease, perFrame, TAU } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createBuckets, imbalance, LOTS } from './model'
import type { FlowBucketsParams } from './types'
import type { StageView } from '../core/stage'

type Model = ReturnType<typeof createBuckets>['model']
type Labels = NonNullable<FlowBucketsParams['labels']>

const WIDTH = 226
const SHOWN = 10
const PITCH = WIDTH / (SHOWN - 0.5)
const BAR = PITCH - 4
/** 上面的差距長條，和下面的買賣長條 */
const GAPS = { zero: 107, height: 92 }
const SPLIT = { top: 118, height: 111 }
/** 差距超過一半就標成紅色 */
const LOPSIDED = 0.5
const DIAL = { x: 284, y: 46, radius: 40, ticks: 15, full: 0.9 }
/** 正在裝的這一桶：6 × 6 格 */
const CRATE = { x: 240, y: 144, columns: 6, pitch: [15, 14], size: [13, 12] } as const
const WHITE = '#fff'
/** 指針跟上讀數的速度 */
const NEEDLE = perFrame(0.08)
/** 新的一桶每秒滑進幾格 */
const SLIDE = 2.6

const toGapY = (value: number): number => GAPS.zero - value * GAPS.height

function drawBuckets(pen: ReadoutPen, { buckets, long }: Model, slide: number, time: number) {
  const shown = buckets.slice(-SHOWN - 1)

  pen.grid([0, 0, WIDTH, GAPS.zero], 5, 4)
  shown.forEach((buys, i) => {
    const gap = imbalance(buys)
    const isHot = gap > LOPSIDED
    const x = (i - 1.5 + slide) * PITCH
    const y = toGapY(gap)
    const bought = SPLIT.height * buys / LOTS
    const fill = pen.ctx.createLinearGradient(0, y, 0, GAPS.zero)

    fill.addColorStop(0, isHot ? '#e0243f' : '#4d78dd')
    fill.addColorStop(1, isHot ? '#7d1226' : '#1d2f63')
    pen.rect(x, y, BAR, GAPS.zero - y, fill)
    pen.rect(x, y, BAR, 1.4, 'rgba(255,255,255,.6)')
    pen.rect(x, SPLIT.top, BAR, SPLIT.height - bought, isHot ? '#e22a44' : '#a81f36')
    pen.rect(x, SPLIT.top + SPLIT.height - bought, BAR, bought, isHot && buys > LOTS / 2 ? TONE.green : '#259a5c')

    if (isHot || i === shown.length - 1) {
      pen.box([x, SPLIT.top, BAR, SPLIT.height], {
        stroke: isHot ? WHITE : 'rgba(255,255,255,.35)', radius: 0, lineWidth: 1.3,
      })
    }
  })

  const half = SPLIT.top + SPLIT.height / 2
  const level = toGapY(long)

  pen.line([0, half], [WIDTH, half], 'rgba(255,255,255,.3)', 1, [2, 3])
  pen.line([0, level], [WIDTH, level], 'rgba(247,201,52,.35)', 7)
  pen.line([0, level], [WIDTH, level], TONE.yellow, 2.4)
  for (let i = 0; i < 6; i++) pen.disc((i / 6 + time * 0.12) % 1 * WIDTH, level, 1.7, '#fff6cf')
}

/** 半圓形的儀表，指針慢慢跟上最近的差距 */
function createDial(pen: ReadoutPen) {
  let needle = 0.3
  const { x, y, radius, ticks, full } = DIAL
  const tickColor = (i: number) => {
    if (i < 6) return TONE.green

    return i < 9 ? TONE.yellow : TONE.red
  }

  return ({ short, isHot }: Model, { still }: StageView, dt: number, { calm, toxic }: Labels) => {
    needle = still ? short / full : ease(needle, short / full, dt, NEEDLE)

    for (let i = 0; i < ticks; i++) {
      const from = TAU / 2 * (1 + i / ticks)

      pen.ctx.beginPath()
      pen.ctx.arc(x, y, radius, from + 0.03, from + TAU / 2 / ticks - 0.03)
      pen.ctx.strokeStyle = translucent(tickColor(i), i / ticks < short / full ? 1 : 0.28)
      pen.ctx.lineWidth = 7
      pen.ctx.stroke()
    }

    const angle = TAU / 2 * (1 + clamp(needle))
    const label = isHot ? toxic : calm

    pen.line([x, y], [x + Math.cos(angle) * 30, y + Math.sin(angle) * 30], WHITE, 2.4)
    pen.disc(x, y, 3.4, WHITE)
    if (label) pen.text(label, x, 64, { size: 11, color: isHot ? TONE.red : TONE.green, align: 'center', weight: 800 })
  }
}

/** 正在裝的這一桶：買賣各幾筆，一格一格填滿 */
function drawCrate(pen: ReadoutPen, { lots, isHot }: Model, labels: Labels) {
  const buys = lots.filter(Boolean).length
  const sides = [[246, buys, TONE.green, labels.buy], [306, lots.length - buys, TONE.red, labels.sell]] as const

  for (const [x, count, color, label] of sides) {
    pen.rect(x, 124 - count * 1.3, 15, count * 1.3, color)
    pen.text(label ? `${label} ${count}` : String(count), x + 7, 134, { size: 7.5, color, align: 'center' })
  }

  pen.box([236, 140, 96, 90], { stroke: isHot ? TONE.red : '#4c6fd0', radius: 0, lineWidth: 1.6 })

  for (let i = 0; i < LOTS; i++) {
    const x = CRATE.x + i % CRATE.columns * CRATE.pitch[0]
    const y = CRATE.y + Math.floor(i / CRATE.columns) * CRATE.pitch[1]
    const filled = lots[i] ? TONE.green : TONE.red

    pen.rect(x, y, ...CRATE.size, i < lots.length ? filled : '#10121e')
    if (i === lots.length - 1) pen.box([x, y, ...CRATE.size], { stroke: WHITE, radius: 0, lineWidth: 1.4 })
  }
}

export default defineSketch<FlowBucketsParams>(({ ctx, env, initial, params }) => {
  let time = 0
  let slide = 0
  const { seed = 11, lean = 0.86 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createBuckets(createRandom(seed), lean)
  const drawDial = createDial(pen)
  let { closed } = model

  return {
    design: READOUT,
    frame: (view, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      time += step
      advance(step)
      if (model.closed !== closed) slide = 1
      closed = model.closed
      slide = view.still ? 0 : Math.max(0, slide - step * SLIDE)
      pen.clip([0, 0, WIDTH, 234], () => drawBuckets(pen, model, slide, time))
      pen.note(labels.gap, 4, 12)
      pen.note(labels.average, WIDTH - 2, 12, { color: TONE.yellow, align: 'right' })
      pen.note(labels.buckets, 4, 129)
      drawDial(model, view, dt, labels)
      drawCrate(pen, model, labels)
    },
  }
})
