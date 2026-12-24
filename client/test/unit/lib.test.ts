import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bitRows } from '@/lib/bit-text'
import { hueToRgb } from '@/lib/color'
import { HALL_LIGHTS } from '@/lib/halls'
import { joinList } from '@/lib/list'
import { cumulate, niceTicks, stackAreas } from '@/lib/stack'

describe('niceTicks', () => {
  it.each([
    [0, [0, 0.5, 1]],
    [7, [0, 2, 4, 6, 8]],
    [100, [0, 50, 100]],
    [232837, [0, 100000, 200000, 300000]],
  ])('%d 的刻度', (max, ticks) => {
    expect(niceTicks(max)).toEqual(ticks)
  })

  it('最後一個刻度一定蓋得住最大值', () => {
    for (let max = 1; max < 5000; max += 37) expect(niceTicks(max).at(-1)).toBeGreaterThanOrEqual(max)
  })
})

describe('堆疊', () => {
  it('每一層的下緣就是前一層的上緣', () => {
    expect(stackAreas([[1, 2], [10, 20]])).toEqual([
      { bottom: [0, 0], top: [1, 2] },
      { bottom: [1, 2], top: [11, 22] },
    ])
  })

  it('逐項累加，負數也算', () => {
    expect(cumulate([3, -1, 4])).toEqual([3, 2, 6])
    expect(cumulate([])).toEqual([])
  })
})

describe('bitRows', () => {
  it('七列筆畫加上下留白，每一列一樣寬', () => {
    const rows = bitRows('CHASER')

    expect(rows).toHaveLength(9)
    expect(new Set(rows.map((row) => row.length))).toEqual(new Set([6 * 5 + 5 + 2]))
    expect(rows[0]).not.toContain('1')
    expect(rows[1]).toContain('1')
  })

  it('沒有收錄的字母直接報錯', () => {
    expect(() => bitRows('Z')).toThrow('Z')
  })
})

describe('hueToRgb', () => {
  it.each([
    [0, [1, 0.2, 0.2]],
    [120, [0.2, 1, 0.2]],
    [240, [0.2, 0.2, 1]],
    [360, [1, 0.2, 0.2]],
  ])('色相 %d', (hue, expected) => {
    hueToRgb(hue).forEach((channel, i) => expect(channel).toBeCloseTo(expected[i]))
  })
})

describe('joinList', () => {
  it('依語言換分隔符號', () => {
    expect(joinList('zh-TW', ['Rust', 'egui'])).toBe('Rust、egui')
    expect(joinList('en', ['Rust', 'egui'])).toBe('Rust, egui')
  })
})

it('畫布用的展區色和 globals.css 的夜間館一致', () => {
  const [, night] = readFileSync('src/app/globals.css', 'utf8').match(/^\.dark {([^}]+)}/m) ?? []

  for (const [hall, color] of Object.entries(HALL_LIGHTS)) expect(night).toContain(`--${hall}: ${color};`)
})
