import type { Random } from '../core/random'

/** 說的機會切成幾格來對答案 */
export const BINS = 10
/** 只看最近這麼多題 */
export const KEPT = 2400

export interface Guess {
  /** 說有幾成，0 到 1 */
  said: number
  came: boolean
}

export interface Bin {
  count: number
  /** 這一格平均說幾成、真的發生幾成 */
  said: number
  came: number
}

export interface Report {
  bins: readonly Bin[]
  /** 每一題差多少的平方，平均起來；愈小愈好 */
  score: number
  /** 說得不準、分得開、事情本身多難猜：score 大約等於第一份減第二份加第三份 */
  parts: readonly [number, number, number]
  /** 說的和真的平均差多少 */
  gap: number
}

const odds = (x: number) => 1 / (1 + Math.exp(-x))

/** 出一題：先有真正的機會，再照說話的習慣講出來；太有把握的人會把七成說成九成 */
export function ask(random: Random, lean: number): Guess {
  const truth = random.gauss() * 1.5

  return { said: odds(truth * 2 ** (lean * 1.4) + random.gauss() * 0.15), came: random.next() < odds(truth) }
}

/** 對答案：每一格說的和真的各是多少，再把分數拆成三份 */
export function grade(guesses: readonly Guess[]): Report {
  const sums = Array.from({ length: BINS }, () => ({ count: 0, said: 0, came: 0 }))
  let [score, hits] = [0, 0]

  for (const { said, came } of guesses) {
    const bin = sums[Math.min(BINS - 1, Math.floor(said * BINS))]

    bin.count++
    bin.said += said
    bin.came += Number(came)
    score += (said - Number(came)) ** 2
    hits += Number(came)
  }

  const total = guesses.length || 1
  const usual = hits / total
  const bins = sums.map(({ count, said, came }, i) => count ? { count, said: said / count, came: came / count } : { count, said: (i + 0.5) / BINS, came: (i + 0.5) / BINS })
  const weigh = (of: (bin: Bin) => number) => bins.reduce((sum, bin) => sum + bin.count * of(bin), 0) / total

  return {
    bins,
    score: score / total,
    parts: [weigh(({ said, came }) => (said - came) ** 2), weigh(({ came }) => (came - usual) ** 2), usual * (1 - usual)],
    gap: weigh(({ said, came }) => Math.abs(said - came)),
  }
}
