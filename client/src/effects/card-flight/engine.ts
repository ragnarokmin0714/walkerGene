import { get2d } from '../core/context'
import { clamp, ease, TAU } from '../core/math'
import { createPen, translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { MOVE, placeAt, stageAt, STAY } from './model'
import { paintThumb, THUMB } from './thumbs'
import type { CardFlightParams } from './types'

const [HEIGHT, MIN_WIDTH] = [360, 400]
/** 縮圖先畫好存起來；放大到幾倍才夠銳利 */
const DETAIL = 2
const [VIOLET, DEEP, PALE] = ['#7a55d6', '#4b2fa8', '#a88bf0']
/** 兩圈軌道的線：大小、斜多少 */
const ORBITS = [[0.41, 0.4, 0.05], [0.36, 0.46, -0.2], [0.22, 0.205, -0.08], [0.26, 0.31, 0.35]] as const
/** 停用動態時停在兩圈轉起來之後 */
const HOLD = STAY.grid + MOVE + STAY.rows + MOVE

/** 中間的標誌：一座小小的圓頂講堂。turn 從 0 到 1，像從側面轉到正面 */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, turn: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size * Math.sin(turn * TAU / 4), size)
  ctx.fillStyle = PALE
  ctx.beginPath()
  ctx.arc(0, -0.08, 0.36, TAU / 2, TAU)
  ctx.fill()
  ctx.fillRect(-0.05, -0.56, 0.1, 0.14)
  ctx.fillStyle = VIOLET
  ctx.fillRect(-0.5, -0.03, 1, 0.11)
  for (const left of [-0.44, -0.19, 0.06, 0.31]) ctx.fillRect(left, 0.13, 0.13, 0.27)
  ctx.fillStyle = DEEP
  ctx.fillRect(-0.54, 0.44, 1.08, 0.1)
  ctx.restore()
}

export default defineSketch<CardFlightParams>(({ ctx, env, initial, params }) => {
  const { seed = 9, cards = 18, titles = [] } = initial
  const pen = createPen(ctx, { font: env.fonts.sans, size: 10, color: DEEP, glow: [[0.3, '66'], [0.6, '1c']] })
  const random = createRandom(seed)
  const thumbs = Array.from({ length: cards }, (_, i) => {
    const canvas = document.createElement('canvas')
    const brush = get2d(canvas)

    canvas.width = THUMB.width * DETAIL
    canvas.height = THUMB.height * DETAIL
    brush.scale(DETAIL, DETAIL)
    brush.beginPath()
    brush.roundRect(0, 0, THUMB.width, THUMB.height, 9)
    brush.clip()
    paintThumb(brush, env.fonts.sans, random, i, titles[i])

    return canvas
  })
  let time = 0
  let lit = 0

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, HEIGHT * width / height) : width,
    settle: HOLD + 3,
    frame: ({ width, height, still }, dt) => {
      time += dt * (params().speed ?? 1)

      const { stage, elapsed } = stageAt(time)
      const isRinging = stage === 'rings'

      lit = still ? Number(isRinging) : ease(lit, Number(isRinging && elapsed > MOVE * 0.4 && elapsed < STAY.rings + MOVE), dt, 0.3)

      if (lit > 0.01) {
        for (const [across, along, tilt] of ORBITS) {
          ctx.beginPath()
          ctx.ellipse(width / 2, height / 2, across * width, along * height, tilt, 0, TAU)
          ctx.strokeStyle = translucent(VIOLET, 0.32 * lit)
          ctx.lineWidth = 0.7
          ctx.stroke()
        }
        pen.glow(width / 2, height / 2, 74, PALE, 0.5 * lit)
        ctx.globalAlpha = clamp(lit * 1.4)
        drawMark(ctx, width / 2, height / 2, 52, lit)
        ctx.globalAlpha = 1
      }

      thumbs.forEach((thumb, i) => {
        const place = placeAt({ width, height, count: cards }, i, time)

        if (place.alpha < 0.01) return

        const tall = place.width * THUMB.height / THUMB.width

        ctx.save()
        ctx.globalAlpha = place.alpha
        ctx.translate(place.x, place.y)
        ctx.rotate(place.tilt)
        ctx.fillStyle = 'rgba(60,38,120,.14)'
        ctx.beginPath()
        ctx.roundRect(-place.width / 2, -tall / 2 + place.width * 0.03, place.width, tall, place.width * 0.05)
        ctx.fill()
        ctx.drawImage(thumb, -place.width / 2, -tall / 2, place.width, tall)
        ctx.restore()
      })
    },
  }
})
