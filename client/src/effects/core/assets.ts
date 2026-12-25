import { correlate, factor, square } from './linear'
import type { Random } from './random'

/** 幾項東西一起觀察 */
export const ASSETS = 32
/** 估計時看最近幾次 */
export const WINDOW = 128

/** 每一組：跟著大盤走多少、跟著同組的走多少 */
const LINKS = [[0.62, 0.55], [0.6, 0.52], [0.58, 0.5], [0.61, 0.53]] as const

/** 32 項東西分成幾組，同一組的常常一起漲跌；用來示範怎麼從雜訊裡看出分組 */
export function createAssets(random: Random, groups: number) {
  const groupOf = (i: number) => Math.floor(i * groups / ASSETS)
  const linkOf = (i: number) => LINKS[groupOf(i) % LINKS.length]
  /** 真正的相關程度，平常是看不到的 */
  const truth = square(ASSETS, (i, j) => {
    if (i === j) return 1

    return linkOf(i)[0] * linkOf(j)[0] + (groupOf(i) === groupOf(j) ? linkOf(i)[1] ** 2 : 0)
  })
  const lower = factor(truth)
  const draw = () => correlate(lower, Array.from({ length: ASSETS }, random.gauss))
  const samples = Array.from({ length: WINDOW }, draw)

  return {
    truth,
    groupOf,
    /** 看到 count 次新的漲跌，忘掉最舊的 */
    observe: (count: number) => {
      for (let i = 0; i < count; i++) {
        samples.push(draw())
        samples.shift()
      }
    },
    /** 只憑這 128 次漲跌算出來的起伏大小與相關程度 */
    measure: () => {
      const deviations = Array.from({ length: ASSETS }, (_, i) =>
        Math.sqrt(samples.reduce((sum, sample) => sum + sample[i] ** 2, 0) / WINDOW))
      const correlations = square(ASSETS, (i, j) =>
        samples.reduce((sum, sample) => sum + sample[i] * sample[j], 0) / WINDOW / deviations[i] / deviations[j])

      return { deviations, correlations }
    },
  }
}
