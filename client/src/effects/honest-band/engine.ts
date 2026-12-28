import { createDeskPen, WARM } from '../core/desk'
import { clamp } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker, warmUp } from '../core/ticker'
import { createForecaster, type Day } from './model'
import type { HonestBandParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const CHART = { top: 16, height: 150 }
const METER = { top: 190, height: 18, width: 262, bars: 44 }
const SHOWN = 58
const PITCH = WIDTH / (SHOWN - 1)
const EVERY = 0.32
/** 圖的上下各放得下多大的漲跌 */
const REACH = 0.072
const MIDDLE = CHART.top + CHART.height / 2

const toY = (move: number): number => MIDDLE - clamp(move / REACH, -1, 1) * CHART.height / 2

function drawDays(pen: Pen, days: readonly Day[], shift: number) {
  const toX = (i: number) => (i - shift) * PITCH
  const edge = (side: number) => days.map(({ band }, i): Point => [toX(i), toY(side * band)])
  const [top, bottom] = [edge(1), edge(-1)]

  pen.area([...top, ...[...bottom].reverse()], translucent(WARM.green, 0.13))
  pen.poly(top, WARM.green, 1.6)
  pen.poly(bottom, WARM.green, 1.6)

  days.forEach(({ move, isInside }, i) => {
    const [x, y] = [toX(i), toY(move)]

    if (!isInside) pen.glow(x, y, 13, WARM.red, 0.75)
    pen.rect(x - (isInside ? 0.9 : 1.3), Math.min(MIDDLE, y), isInside ? 1.8 : 2.6, Math.abs(y - MIDDLE), isInside ? '#8e8a82' : WARM.red)
    pen.disc(x, y, isInside ? 1.7 : 3, isInside ? '#ffffff' : WARM.red)
  })
}

/** 一格一格的長條，直線是說好的比例 */
function drawMeter(pen: Pen, share: number, level: number) {
  const pitch = METER.width / METER.bars

  for (let i = 0; i < METER.bars; i++) {
    pen.rect(i * pitch, METER.top, pitch - 1.4, METER.height, (i + 0.5) / METER.bars < share ? WARM.green : '#1c1712')
  }

  pen.rect(level * METER.width - 1, METER.top - 4, 2, METER.height + 8, WARM.amber)
  pen.text(`${(share * 100).toFixed(1)}%`, WIDTH, METER.top + 14, { size: 14, color: WARM.green, align: 'right', weight: 800 })
}

export default defineSketch<HonestBandParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const level = clamp(initial.level ?? 0.9, 0.5, 0.98)
  const { days, advance, share } = createForecaster(createRandom(initial.seed ?? 3), level)
  const tick = createTicker(EVERY, advance)

  warmUp(220, advance)

  return {
    design: READOUT,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()
      const shift = tick(dt * speed)

      pen.clip([0, CHART.top, WIDTH, CHART.height], () => drawDays(pen, days.slice(-SHOWN - 1), shift))
      drawMeter(pen, share(), level)
      if (labels.title) pen.text(labels.title, 0, 9, { color: WARM.dim })
      if (labels.inside) pen.text(labels.inside, 0, METER.top - 7, { color: WARM.dim })

      if (labels.misses) {
        pen.text(fill(labels.misses, { count: days.filter(({ isInside }) => !isInside).length }), 0, 224, { color: WARM.red })
      }

      if (labels.target) {
        pen.text(fill(labels.target, { level: `${Math.round(level * 100)}%` }), Math.min(level * METER.width + 30, WIDTH), 224, {
          color: WARM.amber, align: 'right',
        })
      }
    },
  }
})
