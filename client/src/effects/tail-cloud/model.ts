import { createTicker, warmUp } from '../core/ticker'
import { jointBell, jointTail, logGamma, student, tailLink } from './student'
import type { Random } from '../core/random'

export const HISTORY = 900
/** 兩邊都掉進最差的 5% 就算一起崩跌 */
export const CRASH = 0.05

const STEP_SECONDS = 0.9
const NEW_POINTS = 5
const WARM_UP = 3
/** 逐一試過的尾巴厚度 */
const TAILS = [2, 2.4, 2.9, 3.5, 4.2, 5, 6, 7.5, 10, 15]

/** 右邊曲線的橫軸：從最差的 50% 到最差的 1% */
export const LEVELS = Array.from({ length: 14 }, (_, i) => 0.5 * (0.01 / 0.5) ** (i / 13))

/** 直接用點數出來的幾個位置 */
const COUNTED = [0.3, 0.15, 0.08, 0.05, 0.025]
/** 曲線算起來比較久，隔幾步才更新 */
const CURVE_EVERY = 4

/** 一個點是兩邊各自的名次，0 是最差、1 是最好 */
export type Pair = readonly [number, number]

/** 每種厚度先算好每個名次對應的值，之後只要查表 */
const createTables = () => TAILS.map((nu) => {
  const values = new Float64Array(HISTORY + 1)

  for (let i = 1; i <= HISTORY; i++) values[i] = student(nu).quantile(i / (HISTORY + 1))

  return { nu, values, scale: logGamma((nu + 2) / 2) + logGamma(nu / 2) - 2 * logGamma((nu + 1) / 2) }
})

/** 每個點在同一邊排第幾名，從 1 開始 */
function rank(pairs: readonly Pair[], side: 0 | 1): Int16Array {
  const order = pairs.map((_, i) => i).sort((a, b) => pairs[a][side] - pairs[b][side])
  const ranks = new Int16Array(pairs.length)

  order.forEach((i, place) => {
    ranks[i] = place + 1
  })

  return ranks
}

/** 任取兩個點，兩邊的高低順序一不一致；由此換算相關程度（Kendall 等級相關） */
function measureLink(a: Int16Array, b: Int16Array): number {
  const count = a.length
  let agree = 0

  for (let i = 0; i < count; i++) {
    for (let j = 0; j < i; j++) agree += (a[i] - a[j]) * (b[i] - b[j]) > 0 ? 1 : -1
  }

  return Math.sin(Math.PI / 2 * agree / (count * (count - 1) / 2))
}

/** 固定相關程度，比較每種厚度有多可能，再加權平均 */
function measureTail(tables: ReturnType<typeof createTables>, link: number, a: Int16Array, b: Int16Array): number {
  const rest = 1 - link * link
  const scores = tables.map(({ nu, values, scale }) => {
    let score = a.length * (scale - 0.5 * Math.log(rest))

    for (let i = 0; i < a.length; i++) {
      const [x, y] = [values[a[i]], values[b[i]]]

      score += (nu + 1) / 2 * (Math.log(1 + x * x / nu) + Math.log(1 + y * y / nu)) -
        (nu + 2) / 2 * Math.log(1 + (x * x + y * y - 2 * link * x * y) / (nu * rest))
    }

    return score
  })
  const top = Math.max(...scores)
  const weights = scores.map((score) => Math.exp(score - top))

  return weights.reduce((sum, weight, i) => sum + weight * TAILS[i], 0) / weights.reduce((sum, weight) => sum + weight)
}

/** 平常各走各的，壞事卻常常一起來：用 900 個點反推相關程度和尾巴厚度（Student t copula） */
export function createCloud(random: Random, actual: { link: number, tail: number }) {
  const { below } = student(actual.tail)
  const drawPair = (): Pair => {
    const a = random.gauss()
    const b = actual.link * a + Math.sqrt(1 - actual.link ** 2) * random.gauss()
    let spread = 0

    for (let i = 0; i < actual.tail; i++) spread += random.gauss() ** 2

    const stretch = Math.sqrt(actual.tail / spread)

    return [below(a * stretch), below(b * stretch)]
  }
  const pairs = Array.from({ length: HISTORY }, drawPair)
  const tables = createTables()
  const isCrash = ([a, b]: Pair) => a < CRASH && b < CRASH
  let untilCurves = 0
  const model = {
    pairs,
    steps: 0,
    link: 0,
    /** 估計出來的「一起跌到底」的機會 */
    lambda: 0,
    /** 累計看到幾次一起崩跌 */
    crashes: 0,
    /** 最近 900 個點裡：看到幾次、厚尾巴算幾次、鐘形算幾次 */
    counts: [0, 0, 0],
    curves: { tail: [] as number[], bell: [] as number[] },
    counted: [] as (readonly [level: number, chance: number])[],
  }

  const step = () => {
    for (let i = 0; i < NEW_POINTS; i++) {
      const pair = drawPair()

      pairs.push(pair)
      pairs.shift()
      if (isCrash(pair)) model.crashes++
    }

    const [a, b] = [rank(pairs, 0), rank(pairs, 1)]
    const link = measureLink(a, b)
    const nu = measureTail(tables, link, a, b)

    model.link = link
    model.lambda = tailLink(nu, link)
    model.counts = [
      pairs.filter(isCrash).length, jointTail(CRASH, link, nu) * HISTORY, jointBell(CRASH, link) * HISTORY,
    ]

    if (untilCurves-- <= 0) {
      untilCurves = CURVE_EVERY - 1
      model.curves = {
        tail: LEVELS.map((level) => jointTail(level, link, nu) / level),
        bell: LEVELS.map((level) => jointBell(level, link) / level),
      }
    }

    model.counted = COUNTED.map((level) => {
      const low = pairs.filter(([first]) => first < level)

      return [level, low.filter(([, second]) => second < level).length / low.length]
    })
    model.steps++
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}

export type CloudModel = ReturnType<typeof createCloud>['model']
