import { describe, expect, it } from 'vitest'
import { createRandom } from '@/effects/core/random'
import { average, correlation, createReturnStream, deviation, quantile } from '@/effects/core/series'
import { ROBOT, WALKER } from '@/effects/core/sprites'
import { createStudy } from '@/effects/edge-chains/model'
import { createRounds } from '@/effects/forecast-race/model'
import { createBreeder, depthOf, evaluate, sizeOf, type Tree } from '@/effects/formula-tree/model'
import { createForecaster } from '@/effects/honest-band/model'
import { createRing, limitFor } from '@/effects/lead-ring/model'
import { AHEAD, createHistory, RECENT, search } from '@/effects/look-alikes/model'
import { createSignals, sieve } from '@/effects/signal-sieve/model'
import { clean, createWavelets, DAYS, SCALES, split } from '@/effects/wavelet-map/model'

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1)

describe('共用的模擬行情與統計', () => {
  it('平均、標準差、關聯與分位數都和手算的一樣', () => {
    expect(average([1, 2, 6])).toBe(3)
    expect(deviation([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2)
    expect(correlation([1, 2, 3], [10, 20, 30])).toBeCloseTo(1, 10)
    expect(correlation([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1, 10)
    expect(correlation([1, 2, 3], [5, 5, 5])).toBe(0)
    expect(quantile([5, 1, 4, 2, 3], 0.5)).toBe(3)
    expect(quantile([1, 2, 3], 1)).toBe(3)
  })

  it('大漲大跌會一陣一陣來：前後兩天的方向無關，幅度有關', () => {
    const next = createReturnStream(createRandom(3), 1)
    const moves = Array.from({ length: 20_000 }, next)
    const sizes = moves.map(Math.abs)

    expect(deviation(moves)).toBeCloseTo(1, 1)
    expect(Math.abs(correlation(moves.slice(1), moves.slice(0, -1)))).toBeLessThan(0.05)
    expect(correlation(sizes.slice(1), sizes.slice(0, -1))).toBeGreaterThan(0.08)
  })
})

describe('小波圖', () => {
  it('拆開的每一層加回去，就是原來的線', () => {
    const { price } = createWavelets(createRandom(6), 0.45)
    const { details, smooth } = split(price)

    price.forEach((value, i) => expect(details.reduce((sum, row) => sum + row[i], smooth[i])).toBeCloseTo(value, 9))
  })

  it('拿掉雜訊之後，比原來更接近真正的走勢', () => {
    const random = createRandom(2)
    const real = Array.from({ length: DAYS }, (_, i) => 6 * Math.sin(i / 22))
    const noisy = real.map((value) => value + random.gauss() * 0.6)
    const missOf = (values: readonly number[]) => average(values.map((value, i) => Math.abs(value - real[i])))

    expect(missOf(clean(noisy).cleaned)).toBeLessThan(missOf(noisy) * 0.6)
  })

  it('地圖最上面是快的起伏，最下面是慢的', () => {
    const { map } = createWavelets(createRandom(6), 0.45)
    const changes = (row: number) => {
      const line = Array.from(map.slice(row * DAYS, (row + 1) * DAYS))

      return average(line.slice(1).map((value, i) => Math.abs(value - line[i])))
    }

    expect(changes(0)).toBeGreaterThan(changes(SCALES - 1) * 5)
  })
})

describe('找相似', () => {
  const prices = createHistory(createRandom(5))
  const { matches, gaps } = search(prices, 8)

  it('挑出來的是最像的，而且彼此不重疊太多', () => {
    expect(matches).toHaveLength(8)
    expect(gaps[matches[0].start]).toBe(Math.min(...gaps))

    matches.forEach(({ start }, i) => {
      for (const other of matches.slice(i + 1)) expect(Math.abs(other.start - start)).toBeGreaterThan(RECENT / 2)
    })
  })

  it('後來的那幾天不會碰到最近這一段，不會偷看答案', () => {
    for (const { start } of matches) expect(start + RECENT + AHEAD).toBeLessThanOrEqual(prices.length - RECENT)
  })
})

describe('篩訊號', () => {
  it('照 Benjamini–Hochberg 的例子：第 k 小的要低於 k / 全部 × 5%', () => {
    expect(sieve([0.001, 0.2, 0.012, 0.9])).toEqual([true, false, true, false])
    // 第一個自己過不了，但第二個過得了，兩個就都留下
    expect(sieve([0.03, 0.045])).toEqual([true, true])
    expect(sieve([0.5, 0.6])).toEqual([false, false])
  })

  it('全部都沒用時，單獨看會有大約 5% 像真的，篩過幾乎不剩', () => {
    const signals = SEEDS.flatMap((seed) => createSignals(createRandom(seed), 300, 0, 0))

    expect(signals.filter(({ chance }) => chance < 0.05).length / signals.length).toBeCloseTo(0.05, 1)
    expect(signals.filter(({ isKept }) => isKept).length).toBeLessThan(10)
  })
})

describe('公式樹', () => {
  it('照著樹算出答案，除以零當成 1', () => {
    const tree: Tree = {
      name: 'max',
      left: { name: '÷', left: { feature: 0 }, right: { constant: 0 } },
      right: { name: '−', left: { feature: 1 }, right: { constant: 2 } },
    }

    expect(evaluate(tree, [7, 9])).toBe(7)
    expect(evaluate(tree, [7, 0])).toBe(1)
    expect([sizeOf(tree), depthOf(tree)]).toEqual([7, 2])
  })

  it('完全沒有規律時，練習的成績仍然越來越好，沒看過的卻接近零', () => {
    const results = SEEDS.slice(0, 6).map((seed) => {
      const breeder = createBreeder(createRandom(seed), 0)
      const first = breeder.best().tuned

      for (let i = 0; i < 12; i++) breeder.breed()

      return { first, ...breeder.best() }
    })

    for (const { first, tuned } of results) expect(tuned).toBeGreaterThanOrEqual(first)

    expect(average(results.map(({ tuned }) => tuned))).toBeGreaterThan(0.25)
    expect(Math.abs(average(results.map(({ fresh }) => fresh)))).toBeLessThan(0.12)
  })
})

describe('誰先動', () => {
  const leadersOf = (lead: number) => SEEDS.map((seed) =>
    createRing(createRandom(seed), 8, { link: 0.45, lead }).tests.filter(({ isLeader }) => isLeader))

  it('測得越多，要越明顯才算數', () => {
    expect(limitFor(1)).toBeCloseTo(1.96, 2)
    expect(limitFor(168)).toBeGreaterThan(3.4)
  })

  it('沒有人帶頭時幾乎找不到；第一個真的帶頭時，找得到的就是它', () => {
    expect(leadersOf(0).flat().length).toBeLessThanOrEqual(3)
    expect(leadersOf(0.45).every((found) => found.some(({ from, to, lag }) => from === 0 && to === 1 && lag === 1))).toBe(true)
  })
})

describe('預測、範圍與四條鏈', () => {
  it('沒有趨勢時，猜「和今天一樣」平均起來錯得最少', () => {
    const rounds = SEEDS.flatMap((seed) => createRounds(createRandom(seed), 0))
    const misses = [0, 1, 2, 3].map((method) => average(rounds.map((round) => round.misses[method])))

    expect(Math.min(...misses)).toBe(misses[0])
  })

  it.each([0.6, 0.9])('說好 %f，長期就差不多有這麼多落在範圍裡', (level) => {
    const forecaster = createForecaster(createRandom(4), level)
    const shares = Array.from({ length: 30 }, () => {
      for (let i = 0; i < 220; i++) forecaster.advance()

      return forecaster.share()
    })

    expect(Math.abs(average(shares) - level)).toBeLessThan(0.025)
  })

  it('四條鏈走久了，分布的中心就是後來那段日子的平均', () => {
    const { study, advance } = createStudy(createRandom(8), 0.1)

    for (let i = 0; i < 6000; i++) advance()

    const { bins, low, high, money, positive, draws } = study
    const middle = bins.reduce((sum, count, i) => sum + count * (low + (i + 0.5) / bins.length * (high - low)), 0) / draws
    const fresh = (money[199] - money[109]) / 90

    expect(money).toHaveLength(200)
    expect(Math.abs(middle - fresh)).toBeLessThan(0.02)
    expect(positive / draws).toBeGreaterThan(0.5)
  })
})

it('像素小人的每一列一樣寬', () => {
  for (const sprite of [...WALKER, ...ROBOT]) {
    expect(new Set(sprite.map((row) => row.length)).size).toBe(1)
  }
})
