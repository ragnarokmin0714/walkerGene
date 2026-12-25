import { TAU } from '../core/math'
import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

/** 用來估計的步數，以及畫面上看得到的步數 */
export const HISTORY = 900
export const SHOWN = 58
/** 一步的大小超過平常的幾倍，就算是跳動 */
export const THRESHOLD = 3.83

/** 真正的規律：平常晃多大，跳一次平均多少、散得多開 */
const ACTUAL = { sway: 1, jump: -0.4, spread: 7.5 }
const STEP_SECONDS = 0.3
const WARM_UP = 30
/** 一開始反覆估計幾次，才會收斂 */
const FIRST_FITS = 40

/** 鐘形分布的高度；variance 是標準差的平方 */
export const bell = (x: number, mean: number, variance: number): number =>
  Math.exp(-0.5 * (x - mean) ** 2 / variance) / Math.sqrt(TAU * variance)

/** 把每一步拆成「平常的晃動」和「突然跳一下」兩種，估計各占多少、各有多大（EM 演算法） */
export function createJumps(random: Random, chance: number) {
  const drawStep = () => {
    const jump = random.next() < chance ? ACTUAL.jump + ACTUAL.spread * random.gauss() : 0

    return ACTUAL.sway * random.gauss() + jump
  }
  const steps = Array.from({ length: HISTORY }, drawStep)
  const prices = [0]
  const model = { steps, prices, chance: 0.05, sway: 1, jump: 0, spread: 6 }

  for (const step of steps.slice(-SHOWN)) prices.push(prices[prices.length - 1] + step)

  const fit = () => {
    const quiet = model.sway ** 2
    const wild = quiet + model.spread ** 2
    let [jumps, calm, sum, squares] = [0, 0, 0, 0]

    for (const step of steps) {
      const asJump = model.chance * bell(step, model.jump, wild)
      const share = asJump / (asJump + (1 - model.chance) * bell(step, 0, quiet))

      jumps += share
      calm += (1 - share) * step * step
      sum += share * step
      squares += share * step * step
    }

    model.chance = jumps / HISTORY
    model.sway = Math.sqrt(calm / (HISTORY - jumps))
    model.jump = sum / jumps
    model.spread = Math.sqrt(Math.max(0.1, squares / jumps - model.jump ** 2 - model.sway ** 2))
  }

  const advanceStep = () => {
    const step = drawStep()

    steps.push(step)
    steps.shift()
    prices.push(prices[prices.length - 1] + step)
    if (prices.length > SHOWN + 1) prices.shift()
    fit()
  }

  warmUp(FIRST_FITS, fit)
  warmUp(WARM_UP, advanceStep)

  return { model, advance: createTicker(STEP_SECONDS, advanceStep) }
}
