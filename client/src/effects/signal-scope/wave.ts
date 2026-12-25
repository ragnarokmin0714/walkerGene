import { mix, wave } from '../core/math'
import { teal, type Area } from './panes'
import type { Hunt } from './hunt'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'

const STEP = 2
const MARGIN = 9

/** 波形：還沒找到時只有雜訊，鎖定之後看得出有人在說話 */
export function createWave(pen: Pen, random: Random) {
  const { ctx } = pen
  let time = 0

  return ([x, y, width, height]: Area, { lock }: Hunt, dt: number) => {
    const middle = y + height / 2
    const reach = height / 2 - 9

    time += dt

    for (const [offset, alpha] of [[0, 0.3], [-0.5, 0.16], [0.5, 0.16], [-1, 0.16], [1, 0.16]]) {
      pen.line([x + MARGIN, middle + reach * offset], [x + width - MARGIN, middle + reach * offset], teal(alpha), 0.6)
    }

    ctx.beginPath()

    for (let at = x + MARGIN; at < x + width - MARGIN; at += STEP) {
      const place = (at - x) / 100
      const hiss = 0.08 + 0.14 * random.next()
      const breath = Math.max(0, wave(place * 1.7 - time * 0.9)) * 1.3
      const voice = 0.06 + breath * (0.45 + 0.55 * Math.abs(Math.sin(place * 21 - time * 7)))
      const size = reach * Math.min(1, mix(hiss, voice + 0.05 * random.next(), lock))

      ctx.moveTo(at, middle - size)
      ctx.lineTo(at, middle + size)
    }

    ctx.strokeStyle = teal(0.62 + 0.38 * lock)
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
}
