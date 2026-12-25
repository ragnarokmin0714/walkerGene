import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

/** 畫面上留幾步 */
export const STEPS = 46

/** 每一步保留多少上一步的樣子 */
const MEMORY = 0.95
const STEP_SECONDS = 0.38
const WARM_UP = 260

/** 派得上用場的粒子少於這個比例就重新分配 */
export const RESAMPLE_AT = 0.5

/** 依權重重新挑選：離譜的丟掉，準的複製好幾份 */
function resample(paths: readonly Float32Array[], weights: Float64Array, random: Random) {
  const sources = paths.map((path) => path.slice())
  const count = paths.length
  let at = random.next() / count
  let sum = weights[0]
  let pick = 0

  for (const path of paths) {
    while (at > sum && pick < count - 1) sum += weights[++pick]
    path.set(sources[pick])
    at += 1 / count
  }

  weights.fill(1 / count)
}

/** 看不見的波動大小由一群粒子來猜：每顆各走各的，猜得準的分量越來越重 */
export function createFilter(random: Random, count: number, sway: number) {
  const paths = Array.from({ length: count }, () => new Float32Array(STEPS))
  const weights = new Float64Array(count).fill(1 / count)
  let hidden = 0
  const model = {
    paths,
    weights,
    steps: 0,
    /** 還派得上用場的粒子比例 */
    useful: 1,
    history: [] as { hidden: number, guess: number, seen: number, resampled: boolean }[],
  }

  /** 每顆粒子走一步，再依它解釋得了多少這次看到的漲跌來調整分量 */
  const move = (seen: number) => {
    let total = 0

    paths.forEach((path, i) => {
      const next = MEMORY * path[STEPS - 1] + sway * random.gauss()

      path.copyWithin(0, 1)
      path[STEPS - 1] = next
      weights[i] *= Math.exp(-0.5 * (next + seen * seen * Math.exp(-next)))
      total += weights[i]
    })

    let [guess, square] = [0, 0]

    paths.forEach((path, i) => {
      weights[i] /= total
      guess += weights[i] * path[STEPS - 1]
      square += weights[i] ** 2
    })
    model.useful = 1 / square / count

    return guess
  }

  const step = () => {
    hidden = MEMORY * hidden + sway * random.gauss()

    const seen = Math.exp(hidden / 2) * random.gauss()
    const guess = move(seen)
    const resampled = model.useful < RESAMPLE_AT

    if (resampled) resample(paths, weights, random)
    model.steps++
    model.history.push({ hidden, guess, seen, resampled })
    if (model.history.length > STEPS) model.history.shift()
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}
