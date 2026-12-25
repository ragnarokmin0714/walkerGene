import { clamp, ease, mix, perFrame, wave } from '../core/math'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { bell, createJumps, HISTORY, SHOWN, THRESHOLD } from './model'
import type { JumpFinderParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

type Model = ReturnType<typeof createJumps>['model']

const WIDTH = 222
const STEP = WIDTH / (SHOWN - 1)
const PRICE = { top: 20, bottom: 148, height: 152 }
/** 下面的檢查：基線、每一單位多高、最高畫到哪裡 */
const TEST = { zero: 232, unit: 9, max: 62 }
/** 右邊橫躺的分布：上下共 46 個單位；長度取對數，尾巴才看得清楚 */
const SPREAD = { x: 233, height: 230, range: 46, bins: 46 }
const WHITE = '#fff'
/** 上下緣慢慢跟上，走勢才不會忽然縮放 */
const FOLLOW = perFrame(0.06)

const toLength = (density: number): number => Math.max(0, (Math.log(density) + 9.2) * 11.2)
const signed = (value: number): string => `${value < 0 ? '-' : '+'}${Math.abs(value).toFixed(2)}`

/** 跳動的那一步畫成閃電，旁邊標出跳了幾倍 */
function drawJump(pen: ReadoutPen, [from, to]: readonly [Point, Point], step: number, flicker: readonly [number, number]) {
  const [index, phase] = flicker
  const bolt: Point[] = [from]

  for (let k = 1; k < 6; k++) {
    bolt.push([mix(from[0], to[0], k / 6) + wave(k * 9 + index, phase) * 5, mix(from[1], to[1], k / 6)])
  }

  bolt.push(to)
  pen.poly(bolt, 'rgba(247,201,52,.3)', 5)
  pen.poly(bolt, TONE.yellow, 1.6)

  const x = clamp(to[0] + 2, 28, WIDTH - 30)
  const y = to[1] + (step < 0 ? 12 : -8)

  pen.rect(x - 26, y - 7, 52, 10, step < 0 ? 'rgba(255,46,79,.85)' : 'rgba(63,220,134,.85)')
  pen.text(`J ${signed(step)}σ`, x, y + 0.8, { size: 7.4, color: '#0a0308', align: 'center', weight: 800 })
}

/** 走勢，以及下面一根一根的檢查：超過門檻的就是跳動 */
function createPrice(pen: ReadoutPen) {
  let bounds: readonly [number, number] | null = null

  const follow = (prices: readonly number[], still: boolean, dt: number) => {
    const next = [Math.min(...prices) - 2, Math.max(...prices) + 2] as const

    bounds = bounds && !still ? [ease(bounds[0], next[0], dt, FOLLOW), ease(bounds[1], next[1], dt, FOLLOW)] : next

    return bounds
  }

  return ({ steps, prices, sway }: Model, { still }: StageView, { slide, dt, time }: { slide: number, dt: number, time: number }) => {
    const [low, high] = follow(prices, still, dt)
    const toX = (i: number) => (i - 1 - slide) * STEP
    const toY = (value: number) => mix(PRICE.bottom, PRICE.top, (value - low) / (high - low))
    const line = prices.map((price, i): Point => [toX(i), toY(price)])
    const fill = pen.ctx.createLinearGradient(0, PRICE.top, 0, PRICE.height)

    fill.addColorStop(0, 'rgba(70,130,160,.42)')
    fill.addColorStop(1, 'rgba(40,70,100,.05)')
    pen.grid([0, 0, WIDTH, PRICE.height], 6, 5)
    pen.area([...line, [toX(SHOWN), PRICE.height], [toX(0), PRICE.height]], fill)
    pen.poly(line, WHITE, 1.6)

    steps.slice(-SHOWN).forEach((step, i) => {
      const size = Math.abs(step) / sway
      const height = Math.min(TEST.max, size * TEST.unit)
      const isJump = size > THRESHOLD

      pen.rect(toX(i + 1) - 1.6, TEST.zero - height, 3.2, height, isJump ? TONE.yellow : '#4c5166')
      if (isJump) drawJump(pen, [line[i], line[i + 1]], step, [i, Math.floor(time * 14)])
    })

    const [x, y] = line[line.length - 1]
    const limit = TEST.zero - THRESHOLD * TEST.unit

    pen.glow(x, y, 12, TONE.yellow, 0.8)
    pen.disc(x, y, 3, TONE.yellow)
    pen.line([0, limit], [WIDTH, limit], TONE.red, 1.2, [4, 3])
  }
}

/** 橫躺的分布：黃色尾巴是跳動；實線是拆成兩種之後的曲線，虛線是只用一種鐘形去套 */
function drawSpread(pen: ReadoutPen, { steps, chance, sway, jump, spread }: Model) {
  const { x, height, range, bins } = SPREAD
  const counts = new Float32Array(bins)

  for (const step of steps) {
    const bin = Math.floor((0.5 - step / range) * bins)

    if (bin >= 0 && bin < bins) counts[bin]++
  }

  counts.forEach((count, i) => {
    if (!count) return

    const isTail = Math.abs(i - bins / 2 + 0.5) * range / bins > THRESHOLD * sway

    pen.rect(x, i * height / bins + 0.6, toLength(count / HISTORY / (range / bins)), height / bins - 1.4, isTail ? TONE.yellow : '#565b70')
  })

  const quiet = sway ** 2
  const total = quiet + chance * (spread ** 2 + jump ** 2)
  const mixed: Point[] = []
  const single: Point[] = []

  for (let y = 0; y <= height; y += 3) {
    const step = (height / 2 - y) * range / height

    mixed.push([x + toLength((1 - chance) * bell(step, 0, quiet) + chance * bell(step, jump, quiet + spread ** 2)), y])
    single.push([x + toLength(bell(step, 0, total)), y])
  }

  pen.poly(single, 'rgba(220,225,240,.6)', 1, [3, 3])
  pen.poly(mixed, TONE.yellow, 1.8)
}

export default defineSketch<JumpFinderParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 11, chance = 0.0582 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createJumps(createRandom(seed), chance)
  const drawPrice = createPrice(pen)

  return {
    design: READOUT,
    frame: (view, dt) => {
      const { speed = 1, labels = {} } = params()
      const slide = advance(dt * speed)

      time += dt * speed
      pen.clip([0, 0, WIDTH, 234], () => drawPrice(model, view, { slide, dt, time }))
      pen.note(labels.price, 4, 12)
      pen.note(labels.test, 4, 170)
      pen.note(labels.threshold, 78, 170, { color: TONE.red })
      drawSpread(pen, model)
      pen.note(labels.spread, 334, 12, { align: 'right' })
      pen.note(labels.bell, 334, 229, { color: '#aab0c4', align: 'right' })
    },
  }
})
