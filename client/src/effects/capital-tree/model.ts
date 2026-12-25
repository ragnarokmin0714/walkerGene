import { ASSETS, createAssets } from '../core/assets'
import { square, type Matrix } from '../core/linear'
import { createTicker } from '../core/ticker'
import type { Random } from '../core/random'

export const GROUPS = 4

const STEP_SECONDS = 3.6
const NEW_SAMPLES = 48
/** 四組東西各自的起伏大小 */
const SWINGS = [[0.55, 1.15], [1, 1.7], [1.7, 2.8], [0.7, 1.35]] as const

/** 樹的一個節點；最底下的葉子是單獨一項 */
export interface Branch {
  items: readonly number[]
  /** 左右兩邊差多遠；葉子是 0 */
  distance: number
  sides?: readonly [Branch, Branch]
  /** 分到總額的幾成 */
  share: number
  /** 橫向位置，0 到 31 */
  x: number
}

const leaf = (item: number): Branch => ({ items: [item], distance: 0, share: 0, x: 0 })
const middle = ({ items }: Branch): number => items.reduce((sum, item) => sum + item, 0) / items.length

/** 兩群東西平均差多遠：越常一起漲跌，距離越近 */
function distanceBetween(a: Branch, b: Branch, correlations: Matrix): number {
  let sum = 0

  for (const i of a.items) {
    for (const j of b.items) sum += Math.sqrt(Math.max(0, 0.5 * (1 - correlations[i][j])))
  }

  return sum / a.items.length / b.items.length
}

/** 從 32 項開始，每次把最像的兩群併成一群，直到只剩一棵樹 */
function growTree(correlations: Matrix): Branch {
  let clusters = Array.from({ length: ASSETS }, (_, i) => leaf(i))

  while (clusters.length > 1) {
    let best = { distance: Infinity, pair: [clusters[0], clusters[1]] as const }

    clusters.forEach((a, i) => clusters.slice(i + 1).forEach((b) => {
      const distance = distanceBetween(a, b, correlations)

      if (distance < best.distance) best = { distance, pair: [a, b] }
    }))

    const [a, b] = best.pair
    const sides = middle(a) < middle(b) ? [a, b] as const : [b, a] as const

    clusters = clusters.filter((cluster) => cluster !== a && cluster !== b)
    clusters.push({ ...leaf(0), items: [...sides[0].items, ...sides[1].items], distance: best.distance, sides })
  }

  return clusters[0]
}

/** 一群東西照「起伏越小、分越多」配好之後，整體還會起伏多大 */
function riskOf({ items }: Branch, covariance: Matrix): number {
  const inverse = items.map((i) => 1 / covariance[i][i])
  const total = inverse.reduce((sum, value) => sum + value, 0)
  let risk = 0

  items.forEach((i, a) => items.forEach((j, b) => {
    risk += inverse[a] / total * (inverse[b] / total) * covariance[i][j]
  }))

  return risk
}

/** 從樹根開始，每個分岔都多分一點給比較穩的那一邊 */
function divide(branch: Branch, share: number, covariance: Matrix) {
  branch.share = share
  if (!branch.sides) return

  const [left, right] = branch.sides
  const [a, b] = [riskOf(left, covariance), riskOf(right, covariance)]

  divide(left, share * (1 - a / (a + b)), covariance)
  divide(right, share * a / (a + b), covariance)
}

/** 葉子由左到右排好，分岔點放在兩邊的正中間 */
function arrange(branch: Branch, order: readonly number[]): number {
  branch.x = branch.sides
    ? (arrange(branch.sides[0], order) + arrange(branch.sides[1], order)) / 2
    : order.indexOf(branch.items[0])

  return branch.x
}

/** 每隔幾秒重新看一次誰和誰像，再把總額沿著樹分下去（階層式風險平價） */
export function createTree(random: Random) {
  const swings = Array.from({ length: ASSETS }, (_, i) => {
    const [low, high] = SWINGS[Math.floor(i * GROUPS / ASSETS)]

    return random.range(low, high)
  })
  const { groupOf, observe, measure } = createAssets(random, GROUPS)

  const build = () => {
    observe(NEW_SAMPLES)

    const { deviations, correlations } = measure()
    const sizes = deviations.map((value, i) => value * swings[i])
    const covariance = square(ASSETS, (i, j) => correlations[i][j] * sizes[i] * sizes[j])
    const root = growTree(correlations)
    const shares = new Float64Array(ASSETS)

    divide(root, 1, covariance)
    arrange(root, root.items)

    const collect = ({ sides, items, share }: Branch) => {
      if (sides) sides.forEach(collect)
      else shares[items[0]] = share
    }

    collect(root)

    return {
      root,
      shares,
      groupShares: Array.from({ length: GROUPS }, (_, group) =>
        shares.reduce((sum, share, i) => sum + (groupOf(i) === group ? share : 0), 0)),
      /** 分散的程度：等於平均分給幾項 */
      spread: 1 / shares.reduce((sum, share) => sum + share * share, 0),
    }
  }

  return { groupOf, build, every: STEP_SECONDS }
}

export type Plan = ReturnType<ReturnType<typeof createTree>['build']>

/** 持續更新的分配；drops 是沿著樹流動的光點各自的步調 */
export function createPlans(random: Random) {
  const { groupOf, build, every } = createTree(random)
  const drops = Array.from({ length: 90 }, () => ({ start: random.next(), pace: random.range(0.5, 1) }))
  const model = { plan: build(), groupOf, drops }

  return {
    model,
    advance: createTicker(every, () => {
      model.plan = build()
    }),
  }
}
