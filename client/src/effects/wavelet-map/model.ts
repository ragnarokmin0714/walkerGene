import { TAU } from '../core/math'
import { accumulate, average, createReturnStream, quantile } from '../core/series'
import type { Random } from '../core/random'

export const DAYS = 256
/** 圖有幾列；最上面是最快的起伏 */
export const SCALES = 30

const LEVELS = 4
/** 每一層把相鄰五天抹平用的比重 */
const KERNEL = [1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16]
/** 純雜訊經過每一層之後剩多大 */
const NOISE_LEFT = [0.7235, 0.2854, 0.1778, 0.1222]
/** 常態分布裡，中位數是標準差的幾倍 */
const MEDIAN = 0.6745
/** 地圖最快與最慢的起伏，一輪是幾天 */
const PERIODS = [3, 90]

export interface Wavelets {
  price: number[]
  cleaned: number[]
  /** 從頭到這一天為止，細小的起伏裡有多少是雜訊，0 到 1 */
  removed: number[]
  /** 每一列、每一天的強弱，已經換成 0 到 1 */
  map: Float32Array
}

/** 每一層的起伏加在一起，從頭累積到每一天 */
const total = (rows: readonly number[][]): number[] =>
  accumulate(rows[0].map((_, day) => rows.reduce((sum, row) => sum + Math.abs(row[day]), 0)))

/** 頭尾不夠的地方用鏡子照出來的補 */
function mirrored(values: readonly number[], at: number): number {
  const last = values.length - 1
  const i = Math.abs(at)

  return values[i > last ? 2 * last - i : i]
}

/** 一層一層抹平；每一層抹掉的，就是那個快慢的起伏 */
export function split(values: readonly number[]) {
  const details: number[][] = []
  let smooth = [...values]

  for (let level = 0; level < LEVELS; level++) {
    const before = smooth

    smooth = before.map((_, i) =>
      KERNEL.reduce((sum, weight, k) => sum + weight * mirrored(before, i + (k - 2) * 2 ** level), 0))
    details.push(before.map((value, i) => value - smooth[i]))
  }

  return { details, smooth }
}

/** 小於門檻的起伏當成雜訊丟掉，大的也往回縮一點，再加回去 */
export function clean(values: readonly number[]) {
  const { details, smooth } = split(values)
  const noise = quantile(details[0].map(Math.abs), 0.5) / MEDIAN / NOISE_LEFT[0]
  const kept = details.map((detail, level) => {
    const limit = noise * NOISE_LEFT[level] * Math.sqrt(2 * Math.log(values.length))

    return detail.map((value) => Math.sign(value) * Math.max(0, Math.abs(value) - limit))
  })

  const [before, after] = [total(details), total(kept)]

  return {
    cleaned: smooth.map((value, i) => kept.reduce((sum, detail) => sum + detail[i], value)),
    removed: before.map((sum, day) => (sum ? 1 - after[day] / sum : 0)),
  }
}

/** 拿長短不同的波去比對每一天，越像就越亮（Morlet 小波） */
function scalogram(values: readonly number[]): Float32Array {
  const middle = average(values)
  const map = new Float32Array(SCALES * DAYS)

  for (let row = 0; row < SCALES; row++) {
    const period = PERIODS[0] * (PERIODS[1] / PERIODS[0]) ** (row / (SCALES - 1))
    const reach = Math.ceil(period * 1.6)
    const strengths = Array.from({ length: DAYS }, (_, day) => {
      let [real, imaginary] = [0, 0]

      for (let k = -reach; k <= reach; k++) {
        const value = (mirrored(values, day + k) - middle) * Math.exp(-0.5 * (k / period * 1.4) ** 2)

        real += value * Math.cos(TAU * k / period)
        imaginary += value * Math.sin(TAU * k / period)
      }

      return Math.hypot(real, imaginary)
    })
    const brightest = quantile(strengths, 0.97)

    strengths.forEach((strength, day) => {
      map[row * DAYS + day] = Math.min(1, strength / brightest)
    })
  }

  return map
}

/** 一段價格：慢慢走的方向，加上每天的雜訊 */
export function createWavelets(random: Random, noise: number): Wavelets {
  const next = createReturnStream(random, 1)
  let pull = 0
  const trend = accumulate(Array.from({ length: DAYS }, () => (pull = pull * 0.9 + next() * 0.22)))
  const price = trend.map((value) => value + random.gauss() * noise)

  return { price, ...clean(price), map: scalogram(price) }
}
