import type { Random } from '../core/random'

/** 三項各最多給幾分，加起來是一百 */
export const PARTS = [50, 30, 20] as const
/** 後來的走勢有幾步 */
export const LATER = 28

/** 最近幾個裡面已經收了幾個，就先停一停，分數再高也不收 */
const WINDOW = 5
const MOST = 3
/** 分數比五十高 1 分，後來平均多走多少 */
const WORTH = 0.008
const NOISE = 0.6

export type Verdict = 'take' | 'skip' | 'stop'

export interface Decision {
  id: number
  parts: readonly number[]
  score: number
  verdict: Verdict
  /** 後來的走勢，從 0 開始 */
  later: number[]
}

/** 中間多、兩頭少的亂數，0 到 1 */
const middling = (random: Random): number => (random.next() + random.next()) / 2

export const judge = (score: number, level: number, recent: readonly Verdict[]): Verdict => {
  if (score < level) return 'skip'

  return recent.slice(-WINDOW).filter((verdict) => verdict === 'take').length >= MOST ? 'stop' : 'take'
}

/** 一個接一個的提案：先打分數，再決定收不收。後來走得好不好和分數有關，但運氣也占一大半 */
export function createDecisions(random: Random) {
  const recent: Verdict[] = []
  let id = 0

  return (level: number): Decision => {
    // 把握和訊號常常一起高，花費各管各的
    const [signal, luck, cost] = [middling(random), random.next(), middling(random)]
    const sure = signal * 0.6 + luck * 0.4
    const parts = [signal, sure, cost].map((share, i) => Math.round((0.25 + share * 0.75) * PARTS[i]))
    const score = parts.reduce((sum, part) => sum + part, 0)
    const verdict = judge(score, level, recent)
    const later = [0]

    recent.push(verdict)
    if (recent.length > WINDOW) recent.shift()
    for (let i = 1; i < LATER; i++) later.push(later[i - 1] + (score - 58) * WORTH + random.gauss() * NOISE)

    return { id: ++id, parts, score, verdict, later }
  }
}
