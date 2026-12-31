import { describe, expect, it } from 'vitest'
import { bullsOf, countBeliefs, createBelief, PEOPLE, ROUNDS, STEPS as BELIEF_STEPS } from '@/effects/belief-field/model'
import { LOOP, placeAt, STAGES, stageAt } from '@/effects/card-flight/model'
import { createCode, sizeOf } from '@/effects/code-ball/model'
import { createRandom } from '@/effects/core/random'
import { average } from '@/effects/core/series'
import { cluesOf, countKinds, createFan, OUTCOMES } from '@/effects/outcome-fan/model'
import { createWalk, FAST, PRACTICE, SIDE, SLOW, spreadOf, startOf, study, trade } from '@/effects/return-surface/model'
import { chanceAbove, createRound, outlook, PAST, STEPS } from '@/effects/strike-paths/model'
import { ask, grade } from '@/effects/trust-curve/model'
import { sum } from '@/lib/stats'

const SEEDS = Array.from({ length: 8 }, (_, i) => i + 1)

describe('收在線上', () => {
  const chanceOf = (seed: number, gap: number, step: number) => {
    const round = createRound(createRandom(seed), 100, 1, gap)

    return chanceAbove(outlook(round, step), round.strike)
  }

  it.each(SEEDS)('種子 %i：線愈高，收在上面的機會愈小；收盤那一刻只剩會或不會', (seed) => {
    expect(chanceOf(seed, 1, PAST)).toBeLessThan(chanceOf(seed, 0, PAST))
    expect(chanceOf(seed, 0, PAST)).toBeLessThan(chanceOf(seed, -1, PAST))
    expect([0, 1]).toContain(chanceOf(seed, 0, STEPS - 1))
  })

  it('每一條路都從現在的價格出發，走到收盤為止', () => {
    const round = createRound(createRandom(3), 100, 1, 0)

    for (const path of outlook(round, 30)) {
      expect(path[0]).toBe(round.real[30])
      expect(path).toHaveLength(STEPS - 30)
    }
  })
})

describe('說話算話', () => {
  const reportOf = (lean: number) => {
    const random = createRandom(5)

    return grade(Array.from({ length: 6000 }, () => ask(random, lean)))
  }

  it('說得剛剛好的人差距最小；說得太滿或太保守，分數都變差', () => {
    const [shy, fair, bold] = [-1, 0, 1].map(reportOf)

    for (const { gap, score } of [shy, bold]) {
      expect(gap).toBeGreaterThan(fair.gap * 2)
      expect(score).toBeGreaterThan(fair.score)
    }
  })

  it('分數拆成三份，合起來還是原來的分數', () => {
    for (const { score, parts: [missed, apart, hard] } of [-1, 0, 1].map(reportOf)) expect(missed - apart + hard).toBeCloseTo(score, 1.5)
  })

  it('一題都還沒答，也不會除以零', () => {
    expect(grade([])).toMatchObject({ score: 0, gap: 0 })
  })
})

describe('信念場', () => {
  const talk = (seed: number, reach: number, steps: number) => {
    const belief = createBelief(createRandom(seed), reach)

    for (let i = 0; i < steps; i++) belief.next()

    return belief
  }

  /** 和隔壁的人差多少，平均起來；聽得進愈多人的話，差得愈少 */
  const roughness = (people: Float32Array) => average(Array.from(people.subarray(1), (opinion, i) => Math.abs(opinion - people[i])))

  it.each(SEEDS)('種子 %i：意見不會超出範圍，也不會一面倒到底', (seed) => {
    const { people } = talk(seed, 0.7, ROUNDS * BELIEF_STEPS)

    expect(Math.max(...people.map(Math.abs))).toBeLessThanOrEqual(1)
    expect(sum(countBeliefs(people, 12))).toBe(PEOPLE)
    expect(bullsOf(people)).toBeGreaterThan(0)
    expect(bullsOf(people)).toBeLessThan(1)
  })

  it('只聽得進自己人的話，鄰居之間的隔閡比較深', () => {
    const roughnessOf = (reach: number) => average(SEEDS.map((seed) => roughness(talk(seed, reach, 26).people)))

    expect(roughnessOf(0.15)).toBeGreaterThan(roughnessOf(1.4) * 1.2)
  })
})

describe('線索扇', () => {
  it.each(SEEDS)('種子 %i：每條線索連到一到三個結果，彼此不重疊，每個結果都有線索', (seed) => {
    const fan = createFan(createRandom(seed), 160)

    expect(sum(countKinds(fan.clues))).toBe(160)
    for (const { outcomes } of fan.clues) {
      expect(outcomes.length).toBeGreaterThanOrEqual(1)
      expect(outcomes.length).toBeLessThanOrEqual(3)
      expect(new Set(outcomes).size).toBe(outcomes.length)
    }
    for (let i = 0; i < OUTCOMES; i++) expect(cluesOf(fan, i).length).toBeGreaterThan(0)

    fan.clues.forEach((a, i) => fan.clues.slice(i + 1).forEach((b) => {
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(Math.max(a.radius, b.radius))
    }))
  })
})

describe('程式球', () => {
  it('線的兩端都在，點都在球裡；線愈多的點畫得愈大', () => {
    const { nodes, links, sizes } = createCode(createRandom(2), 1500)
    const popular = nodes.reduce((best, node) => (node.degree > best.degree ? node : best))
    const lonely = nodes.reduce((least, node) => (node.degree < least.degree ? node : least))

    expect(sum(sizes)).toBe(nodes.length)
    expect(sum(nodes.map(({ degree }) => degree))).toBe(links.length * 2)
    for (const { from, to } of links) {
      expect(from).not.toBe(to)
      expect(nodes[from] && nodes[to]).toBeDefined()
    }
    for (const { at } of nodes) expect(Math.hypot(...at)).toBeLessThanOrEqual(1.000001)
    expect(sizeOf(popular)).toBeGreaterThan(sizeOf(lonely) * 2)
  })
})

describe('報酬地形', () => {
  const walk = createWalk(createRandom(16))
  const order = { from: startOf(0), hours: PRACTICE, fast: FAST[8], slow: SLOW[8] }

  it('插旗的四個地方，各是那一塊裡最好的；最前面的是全部最好的', () => {
    const { grid, high, picks, low } = study(walk, 3, 5)

    expect(picks).toHaveLength(4)
    expect(picks[0].net).toBeCloseTo(high, 6)
    for (const { fast, slow, net } of picks) expect(grid[slow * SIDE + fast]).toBeCloseTo(net, 6)
    expect(low).toBeLessThan(high)
    expect(sum(spreadOf({ window: 3, grid, high, low, picks }, 20))).toBe(SIDE * SIDE)
  })

  it('手續費愈高賺得愈少，進出的次數不變', () => {
    const [cheap, dear] = [0, 30].map((fee) => trade(walk, { ...order, fee }))

    expect(cheap.trades).toBe(dear.trades)
    expect(cheap.trades).toBeGreaterThan(0)
    expect(dear.net).toBeLessThan(cheap.net)
  })

  it('不偷看答案：後面的價格改了，前面的成績一點都不變', () => {
    const until = order.from + order.hours
    const changed = walk.prices.map((price, hour) => (hour < until ? price : price * 3))
    const totals = [0]

    for (const price of changed) totals.push(totals[totals.length - 1] + price)

    expect(trade({ prices: changed, totals }, { ...order, fee: 5 }).net).toBeCloseTo(trade(walk, { ...order, fee: 5 }).net, 9)
  })
})

describe('卡片起飛', () => {
  const room = { width: 800, height: 450, count: 24 }

  it('四個場面輪流一遍，回到原來的地方', () => {
    const seen = new Set(Array.from({ length: 200 }, (_, i) => stageAt(i / 200 * LOOP).stage))

    expect([...seen]).toEqual([...STAGES])
    expect(stageAt(LOOP + 0.5)).toEqual(expect.objectContaining({ stage: stageAt(0.5).stage }))
  })

  it('看得見的卡片不會瞬間移動，換場面的那一刻也接得上', () => {
    const step = 1 / 120

    for (let i = 0; i < room.count; i++) {
      for (let time = 0; time < LOOP; time += step) {
        const [now, next] = [placeAt(room, i, time), placeAt(room, i, time + step)]

        if (now.alpha < 0.05 || next.alpha < 0.05) continue

        expect(Math.hypot(next.x - now.x, next.y - now.y), `第 ${i} 張，第 ${time.toFixed(2)} 秒`).toBeLessThan(room.width * 0.04)
      }
    }
  })
})
