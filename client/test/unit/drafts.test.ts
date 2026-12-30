import { describe, expect, it } from 'vitest'
import { FOOT_PATHS, LIGHT_ROADS } from '@/content/draft-pages'
import { HUD_MARKS } from '@/content/drafts'
import { createRandom } from '@/effects/core/random'
import { foldRoad, meets, middleOf } from '@/effects/foot-prints/road'
import { layTrail } from '@/effects/foot-prints/trail'
import { growTree, swayTree } from '@/effects/rain-bench/tree'
import { areaOf, fracture } from '@/effects/smash-glass/fracture'
import { clickPoint } from '@/lib/click-point'

describe('敲碎的玻璃', () => {
  it.each([[[400, 250]], [[3, 3]], [[799, 10]]] as const)('從 %j 敲下去，碎片拼起來還是一整片', (point) => {
    const [width, height] = [800, 500]
    const shards = fracture(width, height, point, createRandom(4))
    const total = shards.reduce((sum, { points }) => sum + areaOf(points), 0)

    expect(shards.length).toBeGreaterThan(20)
    // 太小的碎屑不畫，所以會少一點點，但不能多出來
    expect(total / (width * height)).toBeGreaterThan(0.995)
    expect(total / (width * height)).toBeLessThan(1.001)
    for (const [x, y] of shards.flatMap(({ points }) => points)) {
      expect(x).toBeGreaterThanOrEqual(-0.001)
      expect(x).toBeLessThanOrEqual(width + 0.001)
      expect(y).toBeGreaterThanOrEqual(-0.001)
      expect(y).toBeLessThanOrEqual(height + 0.001)
    }
  })
})

describe('白紙上的腳印', () => {
  const pages = Object.entries(FOOT_PATHS).flatMap(([page, { path, narrow }]) => [['寬', path] as const, ['手機', narrow ?? path] as const].map(([screen, points]) => ({ page, screen, points })))

  it.each(pages)('$page（$screen）：左右腳輪流，每一步一樣大、差不多遠', ({ points }) => {
    const steps = layTrail(points.map(([x, y]) => [x * 1200, y * 2600] as const), () => 48)

    expect(steps.length).toBeGreaterThan(30)
    steps.slice(1).forEach(({ x, y, foot, length }, i) => {
      const previous = steps[i]
      const distance = Math.hypot(x - previous.x, y - previous.y)

      expect(foot).toBe(-previous.foot)
      expect(length).toBe(48)
      // 轉彎的地方直線距離會短一點
      expect(distance).toBeGreaterThan(60 * 0.7)
      expect(distance).toBeLessThanOrEqual(60 + 0.001)
    })
  })
})

describe('光路', () => {
  /** 籤頁在頁面上的樣子：離上緣 60、寬 100 */
  const place = (width: number, height: number) => ({ start: [[width * 0.5, 60], [width * 0.5 + 100, 60]] as const, width, height })
  const pages = Object.entries(LIGHT_ROADS).flatMap(([page, road]) => [1440, 390].map((width) => ({ page, road, width })))

  it.each(pages)('$page（寬 $width）：一段接一段，左右輪流，一路往下', ({ road, width }) => {
    const legs = foldRoad({ road, ...place(width, width * 4) })

    expect(legs.length).toBeGreaterThan(1)
    legs.forEach(({ upper, lower }, i) => {
      expect(upper[1][0]).toBe((road.wall === 'left') === (i % 2 === 0) ? 0 : width)
      expect(lower[1][0]).toBe(upper[1][0])
      expect(lower[1][1]).toBeGreaterThan(upper[1][1])
      expect(upper[1][1]).toBeGreaterThan(upper[0][1])
      if (i) expect([upper[0], lower[0]]).toEqual([legs[i - 1].upper[1], legs[i - 1].lower[1]])
    })
  })

  it('頁面變長時，前面的路不動，只在後面多折幾次', () => {
    const [short, tall] = [1200, 6000].map((height) => foldRoad({ road: LIGHT_ROADS.qa, ...place(1000, height) }))

    expect(tall.slice(0, short.length)).toEqual(short)
    expect(tall[tall.length - 1].lower[1][1]).toBeGreaterThanOrEqual(6000)
  })

  it('光碰得到的東西會被照到，碰不到的不會', () => {
    const legs = foldRoad({ road: LIGHT_ROADS.home, ...place(1000, 3000) })
    const box = (left: number, top: number) => ({ left, top, right: left + 40, bottom: top + 40 }) as DOMRect

    expect(meets(legs, box(0, 300))).toBeCloseTo(1, 0)
    expect(meets(legs, box(500, 60))).toBeLessThan(0.2)
    expect(meets(legs, box(900, 100))).toBe(Infinity)
  })

  it.each(pages)('$page（寬 $width）：左右腳輪流，愈走愈大，不會走到畫面外', ({ road, width }) => {
    const path = middleOf(foldRoad({ road, ...place(width, width * 4) }), width)
    const steps = layTrail(path, (walked) => 12 + Math.min(walked / 50, 40))

    expect(steps.length).toBeGreaterThan(10)
    steps.forEach(({ x, foot, length, at }, i) => {
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(width)
      if (!i) return

      expect(foot).toBe(-steps[i - 1].foot)
      expect(length).toBeGreaterThanOrEqual(steps[i - 1].length)
      expect(at).toBeGreaterThan(steps[i - 1].at)
    })
  })

  it('往下走的時候腳尖朝下', () => {
    const [first] = layTrail([[50, 0], [50, 1000]], () => 50)

    expect(Math.abs(first.heading)).toBeCloseTo(Math.PI)
  })
})

describe('雨裡的樹', () => {
  it('同一個種子長出同一棵；沒有風的時候也站得直', () => {
    const [tree, same] = [growTree(createRandom(23)), growTree(createRandom(23))]

    swayTree(tree, 0, 0, 0)
    swayTree(same, 0, 0, 0)
    expect(tree).toEqual(same)
    expect(tree.length).toBeGreaterThan(300)
    expect(tree.length).toBeLessThan(2500)
    // 每一枝都接在前面長出來的枝上，算位置時才不會用到還沒算的
    tree.forEach(({ parent }, i) => expect(parent).toBeLessThan(i))
  })
})

describe('提案頁的小東西', () => {
  it('儀器都在頁面裡面', () => {
    for (const { x, y } of HUD_MARKS) {
      expect(Math.min(x, y)).toBeGreaterThanOrEqual(0)
      expect(Math.max(x, y)).toBeLessThanOrEqual(1)
    }
  })

  it('點擊換算成比例；鍵盤沒有位置', () => {
    const currentTarget = { getBoundingClientRect: () => ({ left: 100, top: 50, width: 200, height: 100 }) }
    const click = (detail: number) => ({ detail, clientX: 150, clientY: 125, currentTarget }) as unknown as React.MouseEvent

    expect(clickPoint(click(1))).toEqual({ at: [0.25, 0.75] })
    expect(clickPoint(click(0))).toEqual({})
  })
})
