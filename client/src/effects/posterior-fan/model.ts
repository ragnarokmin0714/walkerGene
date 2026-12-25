import { factor, solveLower, square } from '../core/linear'
import { clamp } from '../core/math'
import { createTicker, warmUp } from '../core/ticker'
import { createSignal, kernel, logLikelihood } from './signal'
import type { Random } from '../core/random'

/** 看得到幾步的過去、往後推測幾步 */
export const PAST = 40
export const AHEAD = 26

const TOTAL = PAST + AHEAD + 1
const STEP_SECONDS = 0.5
/** 太少點時不推測 */
const ENOUGH = 60
const WARM_UP = 180

/** 逐一試過的平滑度與雜訊，組成一張表 */
export const TRIED = { lengths: 24, noises: 13 }
export const LENGTH_RANGE = [3, 24] as const
export const NOISE_RANGE = [0.14, 0.55] as const

/** 由低到高分成 count 格，每格都是前一格的固定倍數 */
const spaced = ([low, high]: readonly [number, number], count: number): number[] =>
  Array.from({ length: count }, (_, i) => low * (high / low) ** (i / (count - 1)))

const LENGTHS = spaced(LENGTH_RANGE, TRIED.lengths)
const NOISES = spaced(NOISE_RANGE, TRIED.noises)

/** 依可能性加權平均，得到最像的平滑度與雜訊 */
function weigh(table: Float64Array): { length: number, noise: number } {
  const top = Math.max(...table)
  let [weight, length, noise] = [0, 0, 0]

  table.forEach((value, i) => {
    const share = Math.exp(value - top)

    weight += share
    length += share * LENGTHS[i % TRIED.lengths]
    noise += share * NOISES[Math.floor(i / TRIED.lengths)]
  })

  return { length: length / weight, noise: noise / weight }
}

/** 高斯過程：從量到的點，推測整條走勢（過去和未來）的平均、把握程度，以及幾種可能的走法 */
function infer(quotes: readonly (number | null)[], { length, noise }: { length: number, noise: number }, draws: readonly number[][]) {
  const seen = quotes.slice(-PAST - 1).flatMap((quote, i) => quote === null ? [] : [{ at: i - PAST, quote }])
  const times = seen.map(({ at }) => at)
  const lower = factor(times.map((a) => times.map((b) => kernel(a - b, length) + (a === b ? noise ** 2 : 0))))
  const known = solveLower(lower, seen.map(({ quote }) => quote))
  const links = Array.from({ length: TOTAL }, (_, j) =>
    solveLower(lower, times.map((time) => kernel(time - (j - PAST), length))))
  const mean = links.map((link) => link.reduce((sum, value, i) => sum + value * known[i], 0))
  const covariance = square(TOTAL, (i, j) => {
    if (j > i) return 0

    let sum = kernel(i - j, length)

    for (let k = 0; k < known.length; k++) sum -= links[i][k] * links[j][k]

    return sum + (i === j ? 1e-6 : 0)
  })
  const spread = factor(covariance)

  return {
    mean,
    deviation: covariance.map((row, i) => Math.sqrt(Math.max(0, row[i]))),
    paths: draws.map((draw) => mean.map((middle, i) => {
      let height = middle

      for (let k = 0; k <= i; k++) height += spread[i][k] * draw[k]

      return height
    })),
  }
}

export type Posterior = ReturnType<typeof infer>

interface FanSettings {
  smoothness: number
  noise: number
  /** 同時推測幾種可能的走法 */
  ghosts: number
}

/** 走勢往前走，同時估計平滑度、雜訊，以及接下來的走勢 */
export function createFan(random: Random, { smoothness, noise, ghosts }: FanSettings) {
  const signal = createSignal(random, clamp(smoothness, ...LENGTH_RANGE), clamp(noise, ...NOISE_RANGE))
  const table = new Float64Array(TRIED.lengths * TRIED.noises)
  const draws = Array.from({ length: ghosts }, () => Array.from({ length: TOTAL }, random.gauss))
  let row = 0
  /** 表格一次只重算幾列，輪流更新 */
  let rowsPerStep = 1
  const model = {
    ...signal,
    table,
    steps: 0,
    guess: { length: 9, noise: 0.3 },
    posterior: { mean: [], deviation: [], paths: [] } as Posterior,
  }

  const step = () => {
    signal.step()

    for (const draw of draws) {
      draw.shift()
      draw.push(random.gauss())
    }

    model.steps++
    if (signal.quotes.length < ENOUGH) return

    for (let i = 0; i < rowsPerStep; i++) {
      LENGTHS.forEach((length, column) => {
        table[row * TRIED.lengths + column] = logLikelihood(signal.quotes, length, NOISES[row])
      })
      row = (row + 1) % TRIED.noises
    }

    model.guess = weigh(table)
    model.posterior = infer(signal.quotes, model.guess, draws)
  }

  warmUp(WARM_UP, step)
  rowsPerStep = 5

  return { model, advance: createTicker(STEP_SECONDS, step) }
}
