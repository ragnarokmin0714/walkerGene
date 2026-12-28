import { average, correlation } from '../core/series'
import type { Random } from '../core/random'

const DAYS = 420
/** 帶頭的可能早一天、兩天、三天 */
const LAGS = [1, 2, 3]
/** 同一天的關聯要多強才畫成金線 */
const SAME_DAY = 0.22
/** 真的帶頭時，早幾天 */
const TRUE_LAG = 1

export interface Test {
  from: number
  to: number
  lag: number
  isLeader: boolean
}

export interface Ring {
  /** 同一天就一起動的，以及多同步 */
  links: { a: number, b: number, strength: number }[]
  tests: Test[]
}

/** 測了 count 組，要多明顯才不會是碰巧（Bonferroni 校正後，換成離中心幾個標準差） */
export function limitFor(count: number): number {
  const chance = 0.05 / count / 2
  const t = Math.sqrt(-2 * Math.log(chance))

  return t - (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t ** 3)
}

/** 每天大家一起動一點、自己動一點；第一個前一天的動作，會有一部分傳給第二個 */
function createMoves(random: Random, count: number, link: number, lead: number): number[][] {
  const together = Array.from({ length: DAYS }, random.gauss)
  const moves = Array.from({ length: count }, () =>
    together.map((shared) => Math.sqrt(link) * shared + Math.sqrt(1 - link) * random.gauss()))

  for (let day = TRUE_LAG; day < DAYS; day++) moves[1][day] += lead * moves[0][day - TRUE_LAG]

  return moves
}

/** 兩兩比對：誰和誰同一天動，以及有沒有人早幾天動 */
export function createRing(random: Random, count: number, { link, lead }: { link: number, lead: number }): Ring {
  const moves = createMoves(random, count, link, lead)
  /** 先扣掉大家一起動的部分，剩下的才是自己的 */
  const market = Array.from({ length: DAYS }, (_, day) => average(moves.map((move) => move[day])))
  const own = moves.map((move) => move.map((value, day) => value - market[day]))
  const pairs = moves.flatMap((_, from) => moves.map((_other, to) => [from, to] as const)).filter(([from, to]) => from !== to)
  const limit = limitFor(pairs.length * LAGS.length)

  const tests = pairs.flatMap(([from, to]) => LAGS.map((lag): Test => {
    const strength = correlation(own[from].slice(0, DAYS - lag), own[to].slice(lag))

    // 扣掉大家的平均之後，彼此會稍微互相抵銷，所以只看同方向的
    return { from, to, lag, isLeader: strength * Math.sqrt(DAYS - lag) > limit }
  }))

  for (let i = tests.length - 1; i > 0; i--) {
    const j = random.index(i + 1);

    [tests[i], tests[j]] = [tests[j], tests[i]]
  }

  return {
    links: pairs.filter(([a, b]) => a < b)
      .map(([a, b]) => ({ a, b, strength: correlation(moves[a], moves[b]) }))
      .filter(({ strength }) => strength > SAME_DAY),
    tests,
  }
}
