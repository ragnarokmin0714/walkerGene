import { clamp, ease, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { GlowAreaData, GlowAreaParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const STEP_SECONDS = 0.45
const DESIGN_WIDTH = 760
/** 圖四周的留白；左右放刻度 */
const INSET = { left: 58, right: 54, top: 14, bottom: 16 }
/** 右邊刻度的範圍 */
const RATE = { low: 0.2, high: 0.7 }
/** 模擬：一次賺多少、賠多少，比率線跟上的速度 */
const WIN = { low: 200, high: 700 }
const LOSS = { low: 150, high: 430 }
const FOLLOW = 0.025
const EVEN = (LOSS.low + LOSS.high) / (LOSS.low + LOSS.high + WIN.low + WIN.high)
const FILL = ['rgba(48,160,100,.55)', 'rgba(48,120,60,.05)'] as const

const inThousands = (value: number): string => `${(value / 1000).toFixed(1)}K`

/** 一步一步賺賠出來的總額，和最近的勝率 */
function createTrack({ seed = 9, points = 120, chance = 0.45 }: GlowAreaParams) {
  const random = createRandom(seed)
  const area: number[] = []
  const rate: number[] = []
  let total = 10000
  let share = chance

  const step = (odds: number) => {
    const isWin = random.next() < odds

    total += isWin ? random.range(WIN.low, WIN.high) : -random.range(LOSS.low, LOSS.high)
    share += (Number(isWin) - share) * FOLLOW
    area.push(total)
    rate.push(share)
    if (area.length > points) for (const list of [area, rate]) list.shift()
  }

  for (let i = 0; i < points; i++) step(chance)

  return { data: { area, rate, even: EVEN }, step }
}

export default defineSketch<GlowAreaParams>(({ ctx, env, initial, params }) => {
  let time = 0
  let wait = STEP_SECONDS
  let range: { low: number, high: number } | null = null
  const track = createTrack(initial)
  const pen = createTerminalPen(ctx, env.fonts)

  /** 上下界慢慢跟上資料，新高或新低時圖才不會跳動 */
  const follow = (area: readonly number[], dt: number) => {
    const [low, high] = [Math.min(...area), Math.max(...area)]

    range = range
      ? { low: ease(range.low, low, dt, 0.4), high: ease(range.high, high, dt, 0.4) }
      : { low, high }

    return range
  }

  const draw = ({ width, height }: StageView, { area, rate, even }: GlowAreaData, dt: number) => {
    const { format = inThousands } = params()
    const { low, high } = follow(area, dt)
    const [x0, x1] = [INSET.left, width - INSET.right]
    const [y0, y1] = [INSET.top, height - INSET.bottom]
    const middle = (y0 + y1) / 2
    const toX = (i: number) => mix(x0, x1, i / (area.length - 1))
    const toRate = (value: number) => mix(y1, y0, clamp((value - RATE.low) / (RATE.high - RATE.low)))
    const top = area.map((value, i): Point => [toX(i), mix(y1 - 12, y0 + 4, (value - low) / (high - low || 1))])
    const rates = rate.map((value, i): Point => [toX(i), toRate(value)])
    const gradient = ctx.createLinearGradient(0, y0, 0, y1)

    FILL.forEach((color, i) => gradient.addColorStop(i, color))
    ctx.beginPath()
    for (const [x, y] of [...top, [x1, y1], [x0, y1]]) ctx.lineTo(x, y)
    ctx.fillStyle = gradient
    ctx.fill()

    pen.line([x0, toRate(even)], [x1, toRate(even)], '#d8d8b8', 1.4, [7, 5])
    pen.line([x0, y1], [x1, y1], INK.line)
    pen.poly(rates, '#e2cf52', 2)
    pen.poly(top, '#7df0b4', 2)

    const [head, rateHead] = [top[top.length - 1], rates[rates.length - 1]]
    const pulse = 0.5 + 0.5 * Math.sin(time * 7)

    pen.glow(head[0], head[1], 16 + 10 * pulse, INK.green, 0.95)
    pen.glow(rateHead[0], rateHead[1], 11, INK.yellow, 0.7)

    for (const [value, y] of [[high, y0 + 4], [(high + low) / 2, middle], [low, y1]]) pen.text(format(value), 4, y + 4)
    for (const [value, y] of [[RATE.high, y0 + 4], [(RATE.high + RATE.low) / 2, middle], [RATE.low, y1]]) {
      pen.text(`${Math.round(value * 100)}%`, width - 8, y + 4, { color: INK.yellow, align: 'right', weight: 800 })
    }
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      const { speed = 1, chance = 0.45, data } = params()

      time += dt
      if (!data) for (wait -= dt * speed; wait < 0; wait += STEP_SECONDS) track.step(chance)
      draw(view, data ?? track.data, dt)
    },
  }
})
