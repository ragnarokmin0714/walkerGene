import { describe, expect, it } from 'vitest'
import { createBook as createOrders, depthAt, SHOWN as BARS } from '@/effects/book-heat/model'
import { nearest, RINGS, ringsOf } from '@/effects/code-dial/dial'
import { createRandom } from '@/effects/core/random'
import { average, correlation } from '@/effects/core/series'
import { createBook, turnover } from '@/effects/long-short/model'
import { createWall, DAYS as WALL_DAYS, SLOTS } from '@/effects/minute-wall/model'
import { bend, createOutlook, FUTURE, PATHS, placeOf, TURNS } from '@/effects/news-bend/model'
import { DAYS, FAST, PRACTICE, SLOW, sweep, trade } from '@/effects/pair-sweep/model'
import { createNotes, GROUND, NOTES, OVER, placeOf as placeNote, POURED, remaining, SORTED } from '@/effects/sorting-bowl/model'

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1)

describe('分鐘牆', () => {
  it('下午比清晨熱鬧；起伏大的日子，價格也動得多', () => {
    const { heat, moves } = createWall(createRandom(9), 0.05)
    const slotOf = (from: number, to: number) => average(Array.from(heat).filter((_, i) => i % SLOTS >= from && i % SLOTS < to))
    const wild = moves.map((_, day) => average(Array.from(heat.subarray(day * SLOTS, (day + 1) * SLOTS))))

    expect(moves).toHaveLength(WALL_DAYS)
    expect(slotOf(28, 34)).toBeGreaterThan(slotOf(4, 10) * 1.5)
    expect(correlation(wild, moves.map(Math.abs))).toBeGreaterThan(0.3)
  })
})

describe('掛單熱圖', () => {
  it.each(SEEDS)('種子 %i：沒吃光的牆擋得住價格，每根蠟燭的上下影線都包得住開盤和收盤', (seed) => {
    const { moments, next } = createOrders(createRandom(seed), 3)

    for (let i = 0; i < 300; i++) next()

    expect(moments).toHaveLength(BARS + 1)
    for (const { bar: { open, close, high, low }, event, queues } of moments) {
      expect(high).toBeGreaterThanOrEqual(Math.max(open, close))
      expect(low).toBeLessThanOrEqual(Math.min(open, close))
      if (event && !event.isBroken) expect(Math.sign(open - event.price)).toBe(Math.sign(close - event.price))
      for (const { price, size } of queues) if (size > 0) expect(depthAt(queues, price)).toBeGreaterThanOrEqual(size)
    }
  })
})

describe('多空河', () => {
  const turnoverOf = (smoothness: number) => {
    const { days, next } = createBook(createRandom(4), 8, smoothness)

    for (let i = 0; i < 300; i++) next()
    for (const day of days) expect(day.reduce((sum, value) => sum + Math.abs(value), 0)).toBeCloseTo(1, 9)

    return turnover(days)
  }

  it('比重加起來永遠是 1；主意變得越慢，換手越少', () => {
    expect(turnoverOf(1)).toBeLessThan(turnoverOf(0.5))
    expect(turnoverOf(0.5)).toBeLessThan(turnoverOf(0))
  })
})

describe('參數全掃', () => {
  it('每一種搭配都試到，快線一定比慢線短', () => {
    const { trials, best } = sweep(createRandom(9), 0.1)

    expect(trials).toHaveLength(SLOW.flatMap((slow) => FAST.filter((fast) => fast < slow)).length)
    expect(trials.every(({ fast, slow, equity }) => fast < slow && equity.length === DAYS)).toBe(true)
    expect(trials[best].practice).toBe(Math.max(...trials.map(({ practice }) => practice)))
  })

  it('冠軍後來的成績，平均比挑選時差很多', () => {
    const rounds = SEEDS.map((seed) => {
      const { trials, best } = sweep(createRandom(seed), 0.1)
      const daily = (growth: number, days: number) => Math.log(growth) / days

      return [daily(trials[best].practice, PRACTICE), daily(trials[best].later, DAYS - PRACTICE)] as const
    })

    expect(average(rounds.map(([, later]) => later))).toBeLessThan(average(rounds.map(([practice]) => practice)) * 0.6)
  })

  it('一直漲的時候就一直拿著，而且第一天的決定隔天才生效', () => {
    const price = Array.from({ length: 1300 + SLOW[SLOW.length - 1] }, (_, i) => 1.001 ** i)
    const totals = price.reduce<number[]>((sums, value) => [...sums, sums[sums.length - 1] + value], [0])
    const { equity } = trade(price, totals, 3, 30, 0)

    expect(equity[0]).toBe(1)
    expect(equity[1]).toBeCloseTo(1.001, 9)
    expect(equity[DAYS - 1]).toBeCloseTo(1.001 ** (DAYS - 1), 6)
  })
})

describe('消息轉彎', () => {
  it('好消息整把往上、壞消息往下，而且張得更開；剛開始都還沒感覺', () => {
    const { past, paths } = createOutlook(createRandom(9))
    const last = FUTURE - 1
    const endOf = (kind: keyof typeof TURNS) => paths.map((path) => placeOf(path, last, TURNS[kind], 1))
    const width = (values: readonly number[]) => Math.max(...values) - Math.min(...values)

    expect(past[past.length - 1]).toBe(100)
    expect(paths).toHaveLength(PATHS)
    expect(average(endOf('good'))).toBeGreaterThan(average(endOf('calm')) + 20)
    expect(average(endOf('bad'))).toBeLessThan(average(endOf('calm')) - 20)
    expect(width(endOf('bad'))).toBeGreaterThan(width(endOf('calm')))
    expect(bend(0, TURNS.bad)).toBeCloseTo(0)
    expect(bend(last, TURNS.bad)).toBe(TURNS.bad.push)
  })
})

describe('分揀碗', () => {
  it.each([1, 5, 9])('留下 %i 張：其他的全部掉到下面', (keep) => {
    const notes = createNotes(createRandom(5), 5, keep)

    expect(remaining(notes, POURED - 0.1)).toBe(NOTES)
    expect(remaining(notes, SORTED)).toBe(keep)

    const spots = notes.map((note) => placeNote(note, OVER))

    expect(spots.filter((spot) => spot?.where === 'heap')).toHaveLength(NOTES - keep)
    for (const spot of spots) {
      expect(spot?.at[1]).toBeLessThanOrEqual(GROUND)
      expect(spot?.at[0]).toBeGreaterThan(0)
      expect(spot?.at[0]).toBeLessThan(388)
    }
  })
})

describe('密碼轉盤', () => {
  it('同一組代號永遠一樣；差一個字，八圈的位置都不同', () => {
    expect(ringsOf('gene')).toEqual(ringsOf('gene'))

    const [one, other] = [ringsOf('gene'), ringsOf('genf')]

    expect(one).toHaveLength(RINGS)
    expect(one.filter(({ angle }, i) => Math.abs(angle - other[i].angle) < 0.01)).toEqual([])
  })

  it('永遠走最近的路，不會繞遠', () => {
    for (const [from, to] of [[0.2, 6.1], [6.1, 0.2], [13, 0], [-9, 3]]) {
      expect(Math.abs(nearest(from, to) - from)).toBeLessThanOrEqual(Math.PI + 1e-9)
      expect(Math.cos(nearest(from, to))).toBeCloseTo(Math.cos(to), 9)
    }
  })
})
