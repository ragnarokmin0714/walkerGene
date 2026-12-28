import { describe, expect, it } from 'vitest'
import { FOOT_PATH, HUD_MARKS } from '@/content/drafts'
import { createRandom } from '@/effects/core/random'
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

describe('腳印', () => {
  const stride = 60

  it.each([['寬的畫面', FOOT_PATH.path], ['手機', FOOT_PATH.narrow]] as const)('%s：左右腳輪流，每一步差不多遠', (_, path) => {
    const steps = layTrail(path, 1200, 2600, stride)

    expect(steps.length).toBeGreaterThan(30)
    steps.slice(1).forEach(({ x, y, foot }, i) => {
      const previous = steps[i]

      expect(foot).toBe(-previous.foot)
      // 轉彎的地方直線距離會短一點
      expect(Math.hypot(x - previous.x, y - previous.y)).toBeGreaterThan(stride * 0.7)
      expect(Math.hypot(x - previous.x, y - previous.y)).toBeLessThanOrEqual(stride + 0.001)
    })
  })

  it('往下走的時候腳尖朝下', () => {
    const [first] = layTrail([[0.5, 0], [0.5, 1]], 100, 1000, stride)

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
