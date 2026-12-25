import { ASSETS, createAssets, WINDOW } from '../core/assets'
import { eigen, square } from '../core/linear'
import { clamp } from '../core/math'
import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

const STEP_SECONDS = 1.1
const WARM_UP = 24
const NEW_SAMPLES = 16
/** 直方圖累積最近幾次的結果 */
const POOL = 24
/** 資料越少，純粹的雜訊散得越開 */
const RATIO = ASSETS / WINDOW

/** 橫軸取對數 */
export const AXIS = { low: Math.log(0.08), high: Math.log(22), bins: 60 }
export const toShare = (value: number): number => (Math.log(value) - AXIS.low) / (AXIS.high - AXIS.low)

/** 純粹的雜訊最多能到多大；比它大的才是真的有東西（Marchenko–Pastur） */
function splitNoise(values: readonly number[]): { count: number, level: number } {
  let level = 1
  let count = 0

  for (let i = 0; i < 12; i++) {
    const edge = level * (1 + Math.sqrt(RATIO)) ** 2

    count = values.filter((value) => value > edge * 1.03).length
    level = values.slice(count).reduce((sum, value) => sum + value, 0) / (ASSETS - count)
  }

  return { count, level }
}

/** 只留下真的有東西的那幾個方向，其餘換成一樣的雜訊 */
function clean({ values, vectors }: ReturnType<typeof eigen>, { count, level }: ReturnType<typeof splitNoise>): number[][] {
  const kept = square(ASSETS, (i, j) => {
    let sum = 0

    for (let k = 0; k < count; k++) sum += (values[k] - level) * vectors[k][i] * vectors[k][j]

    return sum + (i === j ? level : 0)
  })
  const sizes = kept.map((row, i) => Math.sqrt(row[i]))

  return kept.map((row, i) => row.map((value, j) => value / sizes[i] / sizes[j]))
}

/** 一直看新的漲跌，把相關矩陣拆成「真的有分組」和「剛好湊巧」兩部分 */
export function createSpectrum(random: Random, groups: number) {
  const assets = createAssets(random, groups)
  const pool: number[][] = []
  const model = {
    truth: assets.truth,
    sample: assets.truth,
    cleaned: assets.truth,
    values: [] as number[],
    /** 找到幾個真的方向 */
    count: 0,
    /** 雜訊的範圍 */
    low: 0,
    high: 1,
    bins: new Float32Array(AXIS.bins),
    pooled: 1,
    steps: 0,
  }

  const step = () => {
    assets.observe(NEW_SAMPLES)

    const { correlations } = assets.measure()
    const parts = eigen(correlations)
    const noise = splitNoise(parts.values)

    pool.push(parts.values)
    if (pool.length > POOL) pool.shift()
    model.bins.fill(0)
    for (const value of pool.flat()) model.bins[clamp(Math.floor(toShare(value) * AXIS.bins), 0, AXIS.bins - 1)]++

    Object.assign(model, {
      sample: correlations,
      cleaned: clean(parts, noise),
      values: parts.values,
      count: noise.count,
      low: noise.level * (1 - Math.sqrt(RATIO)) ** 2,
      high: noise.level * (1 + Math.sqrt(RATIO)) ** 2,
      pooled: pool.length,
      steps: model.steps + 1,
    })
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}

export type SpectrumModel = ReturnType<typeof createSpectrum>['model']
