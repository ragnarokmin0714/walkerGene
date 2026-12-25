import { createDeskPen, WARM } from '../core/desk'
import { clamp } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { createSlide } from '../core/slide'
import { createTicker, warmUp } from '../core/ticker'
import type { Alert, AlertStackParams } from './types'

const DESIGN = [246, 224] as const
const CARD = { height: 40, pitch: 46, radius: 6 }
/** 同時看得到幾張；再舊的已經完全透明，拿掉 */
const VISIBLE = 5
/** 每隔幾秒來一則新的 */
const EVERY = 1.5
const SLIDE_SECONDS = 0.45
/** 最新那一則的光圈多久擴散一次 */
const PULSE = 1.2
const EDGE = '#2a2019'

interface Card {
  alert: Alert
  y: ReturnType<typeof createSlide>
  opacity: ReturnType<typeof createSlide>
}

function drawCard(pen: Pen, { alert }: Card, { y, isNew, pulse, font }: { y: number, isNew: boolean, pulse: number, font: string }) {
  const { title, note = '', stamp = '', color = WARM.green } = alert

  pen.box([0.5, y + 0.5, DESIGN[0] - 1, CARD.height - 1], {
    stroke: isNew ? color : EDGE, fill: isNew ? translucent(color, 0.07) : undefined, radius: CARD.radius,
  })
  pen.disc(14, y + 20, 5, color)
  if (isNew) pen.ring(14, y + 20, 9 * (0.6 + 0.65 * pulse), translucent(color, 1 - pulse))
  pen.text(title, 28, y + 17, { size: 11.4, font })
  pen.text(note, 28, y + 31, { size: 9.2, color: WARM.dim, weight: 400 })
  pen.text(stamp, DESIGN[0] - 8, y + 31, { size: 8.6, color: WARM.faint, align: 'right', weight: 400 })
}

export default defineSketch<AlertStackParams>(({ ctx, env, initial, params }) => {
  const { alerts } = initial
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  let cards: Card[] = []
  let count = 0
  let time = 0

  /** 新的從上面推進來，舊的往下移一格、再淡一點 */
  const push = () => {
    const card: Card = {
      alert: alerts[count++ % alerts.length],
      y: createSlide(-CARD.pitch, SLIDE_SECONDS),
      opacity: createSlide(1, SLIDE_SECONDS),
    }

    cards = [card, ...cards].slice(0, VISIBLE + 1)
    cards.forEach(({ y, opacity }, i) => {
      y.moveTo(i * CARD.pitch)
      opacity.moveTo(1 - i / VISIBLE)
    })
  }

  warmUp(VISIBLE, push)
  for (const { y, opacity } of cards) {
    y.advance(SLIDE_SECONDS)
    opacity.advance(SLIDE_SECONDS)
  }

  const advance = createTicker(EVERY, push)

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step
      advance(step)

      pen.clip([0, 0, ...DESIGN], () => {
        cards.forEach((card, i) => {
          card.y.advance(dt)
          card.opacity.advance(dt)
          ctx.globalAlpha = clamp(card.opacity.at(still))
          drawCard(pen, card, { y: card.y.at(still), isNew: !i, pulse: time / PULSE % 1, font: env.fonts.sans })
        })
      })
    },
  }
})
