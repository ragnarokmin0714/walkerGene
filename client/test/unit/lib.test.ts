import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bitRows } from '@/lib/bit-text'
import { hueToRgb } from '@/lib/color'
import { HALL_LIGHTS } from '@/lib/halls'
import { joinList } from '@/lib/list'
import { cumulate, niceTicks, stackAreas } from '@/lib/stack'
import { THEMES } from '@/lib/themes'
import zh from '../../messages/zh-TW.json'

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
    expect(joinList('ja', ['Rust', 'egui'])).toBe('Rust、egui')
  })
})

describe('外觀', () => {
  /** 一段 CSS 規則裡設定了哪些變數 */
  const variables = (rules: string) => new Map([...rules.matchAll(/^ {2}(--[\w-]+): (.+);$/gm)].map(([, name, value]) => [name, value]))
  const night = variables(readFileSync('src/app/globals.css', 'utf8').match(/^\.dark {([^}]+)}/m)?.[1] ?? '')

  it('畫布用的展區色和 globals.css 的夜間館一致', () => {
    for (const [hall, color] of Object.entries(HALL_LIGHTS)) expect(night.get(`--${hall}`)).toBe(color)
  })

  it('選單裡每一種都有名稱和說明', () => {
    expect(Object.keys(zh.nav.looks)).toEqual([...THEMES])
  })

  // 夜間館和日間館就寫在 globals.css 裡，其他外觀各有自己的檔案
  it.each(THEMES.filter((name) => name !== 'night' && name !== 'day'))('%s 重新指定了夜間館的每一個顏色，展示櫃裡也一樣', (look) => {
    const css = readFileSync(`src/app/looks/${look}.css`, 'utf8')
    const palettes = [...css.matchAll(/^([:[][^{}]+) {\n([^{}]+)^}/gm)]

    expect(night.size).toBeGreaterThan(20)
    // 兩個地方可以共用同一組顏色，也可以分開寫
    for (const place of [`:root[data-theme="${look}"]`, `[data-theme="${look}"] .dark`]) {
      const [, , rules] = palettes.find(([, selectors]) => selectors.split(',\n').includes(place)) ?? []

      expect([...night.keys()].filter((name) => !variables(rules ?? '').has(name)), place).toEqual([])
    }
  })
})
