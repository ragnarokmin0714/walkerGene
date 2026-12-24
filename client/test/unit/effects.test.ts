import { describe, expect, it } from 'vitest'
import { clamp, ease, mix, smooth, wave } from '@/effects/core/math'
import { createRandom } from '@/effects/core/random'

const sample = <T>(count: number, draw: () => T): T[] => Array.from({ length: count }, draw)

describe('createRandom', () => {
  it('同一個種子得到同一串數字，換種子就不同', () => {
    const [a, b, c] = [createRandom(5), createRandom(5), createRandom(6)]

    expect(sample(20, a.next)).toEqual(sample(20, b.next))
    expect(sample(20, createRandom(5).next)).not.toEqual(sample(20, c.next))
  })

  it('數字落在各自的範圍裡', () => {
    const random = createRandom(9)

    for (const value of sample(2000, random.next)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }

    for (const value of sample(2000, () => random.range(-3, 7))) {
      expect(value).toBeGreaterThanOrEqual(-3)
      expect(value).toBeLessThan(7)
    }

    expect(new Set(sample(500, () => random.index(4)))).toEqual(new Set([0, 1, 2, 3]))
  })

  it('gauss 接近平均 0、標準差 1', () => {
    const values = sample(20000, createRandom(3).gauss)
    const mean = values.reduce((total, value) => total + value, 0) / values.length
    const variance = values.reduce((total, value) => total + (value - mean) ** 2, 0) / values.length

    expect(mean).toBeCloseTo(0, 1)
    expect(Math.sqrt(variance)).toBeCloseTo(1, 1)
    expect(values.every(Number.isFinite)).toBe(true)
  })
})

describe('數學工具', () => {
  it('clamp、mix、smooth 的端點', () => {
    expect([clamp(-1), clamp(0.5), clamp(2), clamp(9, 0, 5)]).toEqual([0, 0.5, 1, 5])
    expect([mix(10, 20, 0), mix(10, 20, 0.5), mix(10, 20, 1)]).toEqual([10, 15, 20])
    expect([smooth(0), smooth(0.5), smooth(1)]).toEqual([0, 0.5, 1])
  })

  it('ease 分幾次走都到同一個地方，和畫面更新率無關', () => {
    let steps = 0

    for (let i = 0; i < 10; i++) steps = ease(steps, 1, 0.01, 0.3)

    expect(steps).toBeCloseTo(ease(0, 1, 0.1, 0.3))
  })

  it('wave 不會超過 -1 到 1', () => {
    for (let x = 0; x < 200; x += 0.13) expect(Math.abs(wave(x, x % 7))).toBeLessThanOrEqual(1)
  })
})
