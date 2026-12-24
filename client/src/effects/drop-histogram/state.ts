import { clamp, ease } from '../core/math'
import type { DropHistogramParams } from './types'
import type { Random } from '../core/random'

/** 超出範圍的值折回來，兩端才不會堆出一根假的長條 */
const fold = (value: number, low: number, high: number): number => {
  if (value < low) return Math.min(high, 2 * low - value)

  return value > high ? Math.max(low, 2 * high - value) : value
}

const twoGroups = (random: Random): number =>
  random.next() < 0.465
    ? fold(458 + random.gauss() * 250, 6, 895)
    : -fold(292 + random.gauss() * 150, 3, 595)

export interface Drop {
  bin: number
  progress: number
}

/** 最近幾筆的統計：每格的高度（開根號，小格子才看得到）與兩邊各自的平均 */
function createTally(bins: number, keep: number, split: number, binOf: (value: number) => number) {
  const values: number[] = []
  const targets = new Float32Array(bins)
  const average = (side: readonly number[]) =>
    side.reduce((total, value) => total + value, 0) / (side.length || 1)

  return {
    targets,
    averages: { low: 0, high: 0 },
    add(value: number) {
      values.push(value)
      if (values.length > keep) values.shift()
      targets.fill(0)
      for (const item of values) targets[binOf(item)]++
      for (let i = 0; i < bins; i++) targets[i] = Math.sqrt(targets[i])
      this.averages.high = average(values.filter((item) => item > split))
      this.averages.low = average(values.filter((item) => item <= split))
    },
  }
}

/** 資料、長條高度和掉落中的光點；不負責畫 */
export function createState(initial: DropHistogramParams, random: Random) {
  const { range: [low, high] = [-600, 900], bins = 40, split = 0, keep = 120 } = initial
  const binOf = (value: number) => clamp(Math.floor((value - low) / (high - low) * bins), 0, bins - 1)
  const tally = createTally(bins, keep, split, binOf)
  const draw = (params: DropHistogramParams) => (params.sample ?? twoGroups)(random)
  let wait = 0.6
  let last = 0

  // 一開始就有資料，不要從空圖慢慢長
  for (let i = 0; i < keep - 2; i++) {
    const value = draw(initial)

    tally.add(value)
    last = binOf(value)
  }

  const heights = tally.targets.slice()
  const flash = new Float32Array(bins)
  const drops: Drop[] = []

  return {
    low,
    high,
    split,
    splitBin: Math.round((split - low) / (high - low) * bins),
    heights,
    flash,
    drops,
    averages: tally.averages,
    /** 最近一筆落在哪一格 */
    last: () => last,
    advance(dt: number, params: DropHistogramParams) {
      wait -= dt

      if (wait < 0) {
        const value = draw(params)

        wait = random.range(0.75, 2.1) / (params.speed ?? 1)
        tally.add(value)
        last = binOf(value)
        drops.push({ bin: last, progress: 0 })
      }

      for (let i = 0; i < bins; i++) {
        heights[i] = ease(heights[i], tally.targets[i], dt, 0.18)
        flash[i] = Math.max(0, flash[i] - dt * 1.6)
      }
    },
  }
}
