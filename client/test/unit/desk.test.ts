import { describe, expect, it } from 'vitest'
import { ANSWER, BUSIEST, LEDGER, LEDGER_DAYS, ledgerDay, QUESTION, STEPS } from '@/components/lab/specimens/samples/site'
import { createRandom } from '@/effects/core/random'
import { createSlide } from '@/effects/core/slide'
import { fill } from '@/effects/core/text'
import { place, sortByNeeds } from '@/effects/deploy-order/order'
import { priceCall } from '@/effects/price-grid/option'
import { layoutFor } from '@/effects/query-steps/layout'
import { createQuotes } from '@/effects/rank-table/quotes'
import { layTiles, squarify, type Box } from '@/effects/tree-map/layout'
import { amountOn, blocksOf } from '@/effects/two-clocks/ledger'
import { PROJECTS, sum } from '@/lib/stats'

const areaOf = ({ width, height }: Box): number => width * height
const isInside = (inner: Box, outer: Box): boolean =>
  inner.x >= outer.x - 1e-6 && inner.y >= outer.y - 1e-6 &&
  inner.x + inner.width <= outer.x + outer.width + 1e-6 && inner.y + inner.height <= outer.y + outer.height + 1e-6
const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))

describe('漲跌地圖的排法', () => {
  const area = { x: 10, y: 20, width: 300, height: 200 }

  it('每一塊的面積和大小成正比，剛好鋪滿，彼此不重疊', () => {
    const placed = squarify([5, 1, 8, 3, 3, 20].map((size) => ({ size })), area)

    for (const { item, box } of placed) {
      expect(areaOf(box)).toBeCloseTo(item.size / 40 * areaOf(area), 6)
      expect(isInside(box, area)).toBe(true)
    }

    placed.forEach(({ box }, i) => {
      for (const other of placed.slice(i + 1)) expect(overlap(box, other.box)).toBeLessThan(1e-6)
    })
  })

  it('每一組留下寫組名的空間，組裡的每一塊都不超出去', () => {
    const { headings, tiles } = layTiles([
      { name: '一', items: [['A', 6], ['B', 2]] },
      { name: '二', items: [['C', 3]] },
      { name: '三', items: [['D', 1], ['E', 1]] },
    ], area)

    expect(tiles.map(({ name }) => name).sort()).toEqual(['A', 'B', 'C', 'D', 'E'])
    for (const { box } of tiles) expect(headings.filter((heading) => isInside(box, heading.box))).toHaveLength(1)
  })
})

describe('先後順序', () => {
  it('每個檔案都排在它需要的後面，也畫在它們下面', () => {
    const order = sortByNeeds(STEPS)
    const { spots } = place(STEPS, order)

    expect(order).toHaveLength(STEPS.length)
    STEPS.forEach(({ needs = [] }, i) => {
      for (const need of needs) {
        expect(order.indexOf(need)).toBeLessThan(order.indexOf(i))
        expect(spots[need][1]).toBeLessThan(spots[i][1])
      }
    })
    expect(new Set(spots.map(String)).size).toBe(STEPS.length)
  })

  it('互相需要的永遠等不到，不會排進去，也不會卡住', () => {
    expect(sortByNeeds([{ name: 'a' }, { name: 'b', needs: [2] }, { name: 'c', needs: [1] }])).toEqual([0])
  })
})

describe('兩個日期', () => {
  it('補記之後答案變了，照當時的帳查還是舊的答案', () => {
    expect(amountOn(LEDGER, 30, 53)).toBe(500)
    expect(amountOn(LEDGER, 30, 54)).toBe(650)
    expect(amountOn(LEDGER, 10, 79)).toBe(500)
    expect([ledgerDay(0), ledgerDay(19), ledgerDay(54)]).toEqual(['10/1', '10/20', '11/24'])
  })

  it('切出來的每一塊裡答案都一樣，合起來蓋滿整張圖', () => {
    const { blocks } = blocksOf(LEDGER, LEDGER_DAYS)

    for (const { since, until, known, outdated, amount } of blocks) {
      expect([amountOn(LEDGER, since, known), amountOn(LEDGER, until - 1, outdated - 1)]).toEqual([amount, amount])
    }

    expect(sum(blocks.map(({ since, until, known, outdated }) => (until - since) * (outdated - known)))).toBe(LEDGER_DAYS ** 2)
  })
})

describe('市場', () => {
  it('買權的價格和公式的標準答案一樣；期限越長越貴，履約價越高越便宜', () => {
    expect(priceCall(100, 100, 1, 0.2).value).toBeCloseTo(9.925, 3)
    expect(priceCall(100, 100, 2, 0.2).value).toBeGreaterThan(priceCall(100, 100, 1, 0.2).value)
    expect(priceCall(100, 110, 1, 0.2).value).toBeLessThan(priceCall(100, 100, 1, 0.2).value)

    const step = (priceCall(100.01, 100, 1, 0.2).value - priceCall(99.99, 100, 1, 0.2).value) / 0.02

    expect(priceCall(100, 100, 1, 0.2).delta).toBeCloseTo(step, 4)
  })

  it('排行的走勢線填滿之後長度固定，價格一直是正的', () => {
    const { quotes, tick, warmUp } = createQuotes(createRandom(3), [
      { name: 'A', price: 50, swing: 3 }, { name: 'B', price: 900, swing: 1 },
    ])

    for (let i = 0; i < warmUp + 5000; i++) tick()
    for (const { history, price } of quotes) {
      expect(history).toHaveLength(65)
      expect(Math.min(price, ...history)).toBeGreaterThan(0)
    }
  })
})

describe('兩種寫法', () => {
  it('畫面上的答案就是那五步算出來的，由多到少', () => {
    const python = sum(PROJECTS.map(({ lines }) => lines.Python ?? 0)) / 50

    expect(ANSWER.map(({ name }) => name)).not.toContain('Rust')
    expect(ANSWER.find(({ name }) => name === 'Python')?.total).toBe(Math.round(python))
    expect(ANSWER.map(({ total }) => total)).toEqual(ANSWER.map(({ total }) => total).sort((a, b) => b - a))
  })

  it('程式和 SQL 都講到每一步', () => {
    for (const lines of Object.values(QUESTION)) {
      expect([...new Set(lines.map(({ step }) => step))].sort()).toEqual([0, 1, 2, 3, 4])
    }
  })

  it('容器窄的時候改成上下疊，兩種排法的面板都在設計稿裡', () => {
    const [narrow, wide] = [layoutFor(350), layoutFor(700)]

    expect(narrow.design[0]).toBeLessThan(wide.design[0])
    for (const { design: [width, height], panels } of [narrow, wide]) {
      for (const [x, y, w, h] of panels) expect([x + w <= width, y + h <= height]).toEqual([true, true])
    }
  })
})

describe('共用工具', () => {
  it('fill 照名稱換字，沒給的留白', () => {
    expect(fill('{b}、{a}、{b}', { a: 1, b: '二' })).toBe('二、1、二')
    expect(fill('({missing})', {})).toBe('()')
  })

  it('滑到一半換目標不會跳一下，最後停在新的目標', () => {
    const slide = createSlide(0, 0.4)

    slide.moveTo(10)
    slide.advance(0.1)

    const before = slide.at(false)

    slide.moveTo(-5)
    expect(before).toBeGreaterThan(0)
    expect(slide.at(false)).toBeCloseTo(before)
    slide.advance(1)
    expect(slide.at(false)).toBeCloseTo(-5)
  })

  it('停用動態時直接在終點', () => {
    const slide = createSlide(0, 0.4)

    slide.moveTo(10)
    expect(slide.at(true)).toBe(10)
  })

  it('每四週的提交次數加起來不會超過總數，最忙的專案占比在 0 到 1 之間', () => {
    expect(sum(BUSIEST.map(({ total }) => total))).toBeLessThanOrEqual(sum(PROJECTS.map(({ commits }) => commits)))
    for (const { share } of BUSIEST) {
      expect(share).toBeGreaterThan(0)
      expect(share).toBeLessThanOrEqual(1)
    }
  })
})
