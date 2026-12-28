import { normalCdf } from '../core/math'
import type { Random } from '../core/random'

/** 單獨看，這麼巧的機會低於 5% 就像是有用 */
export const LOOKS_GOOD = 0.05

/** 留下來的訊號裡，最多容許這麼多是假的 */
const FALSE_SHARE = 0.05

export interface Signal {
  /** 純粹靠運氣也會這麼明顯的機會 */
  chance: number
  isKept: boolean
}

/**
 * 一次測很多個，一定有幾個剛好很明顯。
 * 由小排到大，第 k 個要低於 k / 全部 × 5% 才算數（Benjamini–Hochberg 校正）。
 */
export function sieve(chances: readonly number[]): boolean[] {
  const sorted = [...chances].sort((a, b) => a - b)
  const last = sorted.findLastIndex((chance, i) => chance <= (i + 1) / sorted.length * FALSE_SHARE)

  return chances.map((chance) => last >= 0 && chance <= sorted[last])
}

/** 測一整片訊號；share 是其中真的有用的比例，strength 是它們有多明顯 */
export function createSignals(random: Random, count: number, share: number, strength: number): Signal[] {
  const chances = Array.from({ length: count }, () => {
    const isReal = random.next() < share

    return 2 * (1 - normalCdf(Math.abs(random.gauss() + (isReal ? strength : 0))))
  })
  const kept = sieve(chances)

  return chances.map((chance, i) => ({ chance, isKept: kept[i] }))
}
