import { describe, expect, it } from 'vitest'
import { BLOCK_SIZE, BLOCKS, fibersOf, STARS } from '@/components/lab/specimens/samples/projects'
import { columnAt, createTimeline, totalOf } from '@/effects/block-stream/timeline'
import { createTape, FLOORS, profile, SHOWN, weightedPrice } from '@/effects/bubble-tape/model'
import { createRandom } from '@/effects/core/random'
import { average } from '@/effects/core/series'
import { createRuns, record, STEPS, walkOut, type Gate } from '@/effects/exit-gates/model'
import { createFibers, createPins, lineVertices, STRIDE, surface, TUBE } from '@/effects/fiber-torus/geometry'
import { chanceOf, createBooks, LEVELS, nearest, payoff } from '@/effects/payoff-matrix/model'
import { createDecisions, judge, PARTS } from '@/effects/score-ladder/model'
import { arc, createSky, usersOf } from '@/effects/shared-stars/sky'
import { PROJECTS, sum, totalLines } from '@/lib/stats'

const lengthOf = (at: readonly number[]) => Math.hypot(...at)

describe('三道出口', () => {
  const exitsFor = (lean: number, gates = { top: 64, bottom: 36 }) => {
    const random = createRandom(4)
    const exits: Record<Gate, number> = { top: 0, bottom: 0, time: 0 }

    for (let i = 0; i < 6000; i++) exits[walkOut(random, 50, gates, lean).gate]++

    return exits
  }

  it('碰到門就停，沒碰到的走滿全程', () => {
    const random = createRandom(9)
    const gates = { top: 60, bottom: 40 }

    for (let i = 0; i < 500; i++) {
      const { values, gate } = walkOut(random, 50, gates, 0)
      const end = values[values.length - 1]

      expect(values.slice(0, -1).every((value) => value > gates.bottom && value < gates.top)).toBe(true)
      if (gate === 'time') expect(values).toHaveLength(STEPS + 1)
      else expect(end).toBe(gates[gate])
    }
  })

  it('兩道門一樣遠又不偏時各占一半；偏哪一邊，就多從哪一邊出去', () => {
    const even = exitsFor(0)

    expect(Math.abs(even.top - even.bottom) / 6000).toBeLessThan(0.03)
    expect(exitsFor(1).top).toBeGreaterThan(even.top * 1.3)
    expect(exitsFor(-1).bottom).toBeGreaterThan(even.bottom * 1.3)
  })

  it('門越近越容易碰到', () => {
    const { top, bottom } = exitsFor(0, { top: 70, bottom: 40 })

    expect(bottom).toBeGreaterThan(top * 1.5)
  })

  it('一輪跑到最後，每一條路都數到了', () => {
    const { state, advance } = createRuns(createRandom(9), 18, 0)

    for (let t = 0; t < 14.5; t += 0.05) advance(0.05)

    const { exits, top, bottom, time, sums } = state.tally
    const total = exits.top + exits.bottom + exits.time

    expect(state.flights).toHaveLength(0)
    expect(total).toBeGreaterThan(900)
    expect([sum(top), sum(bottom), sum(time)]).toEqual([exits.top, exits.bottom, exits.time])
    expect(sums[0] / total).toBeCloseTo(state.history[state.history.length - 1], 9)
  })

  it('時間那道門的長條照出去的高度分格', () => {
    const { state } = createRuns(createRandom(9), 18, 0)
    const gates = { top: 60, bottom: 40 }

    record(state.tally, { values: [50, 40.1], gate: 'time' }, gates)
    record(state.tally, { values: [50, 59.9], gate: 'time' }, gates)
    expect([state.tally.time[0], state.tally.time[state.tally.time.length - 1]]).toEqual([1, 1])
  })
})

describe('盈虧矩陣', () => {
  it('猜對拿回 size，猜錯賠掉先付的錢', () => {
    const bets = [{ strike: 0.25, side: 1, size: 100, paid: 40 }, { strike: -0.75, side: -1, size: 50, paid: 10 }] as const

    expect(LEVELS.map((level) => payoff(bets, level))).toEqual([0, 0, -50, -50, 50, 50, 50])
  })

  it('照機會付錢，長期不賺也不賠', () => {
    const random = createRandom(5)
    const paid = chanceOf(0.3, 0.75, 1)
    const wins = Array.from({ length: 40_000 }, () => Number(0.3 + random.gauss() > 0.75))

    expect(average(wins)).toBeCloseTo(paid, 2)
    expect(chanceOf(0.3, 0.75, 1) + chanceOf(0.3, 0.75, -1)).toBeCloseTo(1, 6)
  })

  it('每一格都是整數，位置不會跑出表格', () => {
    const { books, place, advance } = createBooks(createRandom(7), 4)

    for (let i = 0; i < 2000; i++) {
      advance(0.05, 3)
      if (i % 20 === 0) place()
      for (const { now } of books) expect(nearest(now)).toBeGreaterThanOrEqual(0)
    }

    for (const { bets, now } of books) {
      expect(bets.length).toBeLessThanOrEqual(5)
      expect(Math.abs(now)).toBeLessThanOrEqual(1.7)
      for (const level of LEVELS) expect(Number.isInteger(payoff(bets, level))).toBe(true)
    }
  })
})

describe('評分梯', () => {
  it('三項加起來就是分數，過關才收，連收三個就先停', () => {
    const next = createDecisions(createRandom(9))
    const all = Array.from({ length: 3000 }, () => next(62))

    all.forEach(({ parts, score, verdict }, i) => {
      expect(sum(parts)).toBe(score)
      parts.forEach((part, k) => expect(part).toBeLessThanOrEqual(PARTS[k]))
      expect(verdict === 'skip').toBe(score < 62)

      const before = all.slice(Math.max(0, i - 5), i).filter((other) => other.verdict === 'take').length

      if (score >= 62) expect(verdict).toBe(before >= 3 ? 'stop' : 'take')
    })
    expect(judge(90, 62, ['take', 'take', 'skip', 'take', 'skip'])).toBe('stop')
  })

  it('收下的後來平均比較好，但不是每一個都好', () => {
    const next = createDecisions(createRandom(3))
    const all = Array.from({ length: 4000 }, () => next(62))
    const ends = (isTaken: boolean) => all.filter(({ verdict }) => (verdict === 'take') === isTaken).map(({ later }) => later[later.length - 1])

    expect(average(ends(true))).toBeGreaterThan(average(ends(false)) + 1)

    const lost = ends(true).filter((end) => end < 0).length / ends(true).length

    expect(lost).toBeGreaterThan(0.15)
    expect(lost).toBeLessThan(0.4)
  })
})

describe('成交泡泡', () => {
  const { trades, next } = createTape(createRandom(9), 0.3)

  for (let i = 0; i < 400; i++) next()

  it('只留最近幾筆，小的比大的多很多', () => {
    expect(trades).toHaveLength(SHOWN)
    expect(trades.filter(({ size }) => size < 40).length).toBeGreaterThan(trades.filter(({ size }) => size >= 180).length * 4)
  })

  it('平均價照數量加權', () => {
    expect(weightedPrice([
      { id: 1, isBuy: true, size: 30, price: 10 }, { id: 2, isBuy: false, size: 10, price: 50 },
    ])).toBe(20)
    expect(weightedPrice([])).toBe(0)
  })

  it('右邊的長條加起來就是全部的數量', () => {
    const { buy, sell } = profile(trades, 40, 60)
    const total = (isBuy: boolean) => sum(trades.filter((trade) => trade.isBuy === isBuy).map(({ size }) => size))

    expect(buy).toHaveLength(FLOORS)
    expect([sum(buy), sum(sell)]).toEqual([total(true), total(false)])
  })
})

describe('疊塊河', () => {
  const columns = [{ name: 'a', blocks: [2, 1] }, { name: 'b', blocks: [0, 0] }, { name: 'c', blocks: [5, 5] }]

  it('一根接一根，頭尾之間空一格', () => {
    expect([1, 2, 3, 4, 5].map((turn) => columnAt(columns, turn))).toEqual([0, 1, 2, null, 0])
    expect(columnAt(columns, -1)).toBeNull()
  })

  it('先疊滿再往右推，然後換下一根', () => {
    const { advance, at } = createTimeline(columns)
    let previous = at()

    for (let i = 0; i < 2000; i++) {
      advance(0.02)

      const now = at()

      if (now.pushed > 0) expect(now.filled).toBe(1)
      if (now.turn === previous.turn) expect(now.filled).toBeGreaterThanOrEqual(previous.filled)
      expect(now.turn - previous.turn).toBeLessThanOrEqual(1)
      previous = now
    }

    expect(previous.turn).toBeGreaterThan(columns.length)
  })

  it('方塊夠裝下每一週的提交，吊牌掛在最忙的那一週', () => {
    BLOCKS.columns.forEach(({ blocks }, week) => blocks.forEach((count, i) => {
      const commits = PROJECTS[i].weekly[week]

      expect(count * BLOCK_SIZE).toBeGreaterThanOrEqual(commits)
      expect(count * BLOCK_SIZE - commits).toBeLessThan(BLOCK_SIZE)
    }))
    expect(Math.max(...BLOCKS.columns.map(totalOf))).toBeGreaterThan(0)

    expect(BLOCKS.tags).toHaveLength(PROJECTS.length)

    for (const { column, layer } of BLOCKS.tags ?? []) {
      expect(PROJECTS[layer].weekly[column]).toBe(Math.max(...PROJECTS[layer].weekly))
    }
  })
})

describe('共用星圖', () => {
  const { places, parts, links } = createSky(createRandom(5), STARS)

  it('星星和小點都在球面上，小點離自己的星星最近', () => {
    for (const { at, star } of parts) {
      expect(lengthOf(at)).toBeCloseTo(1, 9)

      const near = places.map((place) => Math.hypot(...place.map((value, i) => value - at[i])))

      expect(near[star]).toBe(Math.min(...near))
    }
  })

  it('同一個名字兩兩相連，不多也不少', () => {
    const names = [...new Set(STARS.flatMap(({ parts: own }) => own))]
    const pairs = names.map((name) => usersOf(STARS, name)).map((count) => count * (count - 1) / 2)

    expect(links).toHaveLength(sum(pairs))
    for (const { from, to } of links) expect([parts[from].name, parts[from].star === parts[to].star]).toEqual([parts[to].name, false])
  })

  it('弧線從一頭接到另一頭', () => {
    const [from, to] = [places[0], places[3]]

    arc(from, to, 0).forEach((value, i) => expect(value).toBeCloseTo(from[i], 9))
    arc(from, to, 1).forEach((value, i) => expect(value).toBeCloseTo(to[i], 9))
    expect(lengthOf(arc(from, to, 0.5))).toBeGreaterThan(1)
  })
})

describe('纖維環', () => {
  it('環面上每一點離中心線都是管子的粗細', () => {
    for (let i = 0; i < 50; i++) {
      const [x, y, z] = surface(i * 0.7, i * 1.3)

      expect(Math.hypot(Math.hypot(x, y) - 1, z)).toBeCloseTo(TUBE, 9)
    }
  })

  it('一百行一根纖維，一個測試一根針', () => {
    const groups = fibersOf('{count}')
    const random = createRandom(5)
    const [fibers, pins] = [createFibers(random, groups), createPins(random, groups)]

    groups.forEach(({ fibers: count, pins: tests }, i) => {
      expect(Math.abs(count - totalLines(PROJECTS[i]) / 100)).toBeLessThanOrEqual(1)
      expect(tests).toBe(PROJECTS[i].tests)
      expect(fibers.filter(({ group }) => group === i)).toHaveLength(count)
    })

    const vertices = lineVertices(fibers, pins)

    expect(vertices.length % STRIDE).toBe(0)
    expect(vertices.every(Number.isFinite)).toBe(true)
  })
})
