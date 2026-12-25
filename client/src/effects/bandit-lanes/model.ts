import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

const STEP_SECONDS = 0.11
const WARM_UP = 620
/** 試到這麼多次就重新開始 */
const EPISODE = 1000
/** 每幾次記一筆累計的損失 */
const RECORD_EVERY = 8

/** Gamma 分布的亂數（Marsaglia–Tsang 法） */
function drawGamma(random: Random, shape: number): number {
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)

  for (;;) {
    const x = random.gauss()
    const v = (1 + c * x) ** 3

    if (v > 0 && Math.log(1 - random.next()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v
  }
}

const drawBeta = (random: Random, wins: number, losses: number): number => {
  const x = drawGamma(random, wins)

  return x / (x + drawGamma(random, losses))
}

/** 分數最高的是第幾個；平手時取前面的 */
const best = (scores: readonly number[]): number => scores.indexOf(Math.max(...scores))

/** 一種做法到目前為止的紀錄：每條路成功、失敗幾次，以及累計少賺多少 */
interface Record {
  wins: number[]
  losses: number[]
  regret: number
}

const tried = ({ wins, losses }: Record, lane: number): number => wins[lane] + losses[lane]

/** 不知道哪條路比較好，只能邊試邊學：每條路依目前的把握抽一個數字，抽到最大的就走它（Thompson sampling） */
export function createBandit(random: Random, rates: readonly number[]) {
  const top = Math.max(...rates)
  const empty = (): Record => ({ wins: rates.map(() => 0), losses: rates.map(() => 0), regret: 0 })
  let records = { sampling: empty(), bound: empty(), greedy: empty(), random: empty() }
  const model = {
    count: 0,
    /** 每條路目前的把握：成功與失敗的次數各加一 */
    beliefs: rates.map((): readonly [number, number] => [1, 1]),
    /** 這一次各抽到多少、選了哪一條、有沒有成功 */
    draws: rates.map(() => 0.5),
    pick: 0,
    won: false,
    shares: rates.map(() => 0),
    /** 四種做法各累計少賺多少：隨便選、看上限、邊試邊學、偶爾亂選 */
    regrets: [0, 0, 0, 0] as readonly number[],
    history: [] as (readonly number[])[],
  }

  const restart = () => {
    records = { sampling: empty(), bound: empty(), greedy: empty(), random: empty() }
    model.count = 0
    model.history = []
  }

  const step = () => {
    if (model.count > EPISODE) restart()
    model.count++

    /** 四種做法這一次遇到的運氣相同，比較才公平 */
    const luck = random.next()
    const go = (record: Record, lane: number) => {
      const won = luck < rates[lane]
      const list = won ? record.wins : record.losses

      list[lane]++
      record.regret += top - rates[lane]

      return won
    }
    const { sampling, bound, greedy } = records

    model.draws = rates.map((_, i) => drawBeta(random, 1 + sampling.wins[i], 1 + sampling.losses[i]))
    model.pick = best(model.draws)
    model.won = go(sampling, model.pick)

    go(bound, best(rates.map((_, i) => {
      const count = tried(bound, i)

      return count ? bound.wins[i] / count + Math.sqrt(2 * Math.log(model.count) / count) : 9
    })))
    go(greedy, random.next() < 0.1
      ? random.index(rates.length)
      : best(rates.map((_, i) => tried(greedy, i) ? greedy.wins[i] / tried(greedy, i) : 9)))
    go(records.random, random.index(rates.length))

    model.regrets = [records.random, bound, sampling, greedy].map(({ regret }) => regret)
    if (model.count % RECORD_EVERY === 0) model.history.push(model.regrets)
    model.shares = rates.map((_, i) => tried(sampling, i) / model.count)
    model.beliefs = rates.map((_, i) => [1 + sampling.wins[i], 1 + sampling.losses[i]])
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}

export type BanditModel = ReturnType<typeof createBandit>['model']
