import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COMMANDS, hasWallText, MODULES, SPELLS, SPOTS, TONES } from '@/content/board'
import { WORKS } from '@/content/works'
import { birthdays, createStars } from '@/effects/commit-map/map'
import { createRandom } from '@/effects/core/random'
import { lengthOf, momentAt } from '@/effects/spell-check/script'
import { findStats, PROJECTS, WEEKS } from '@/lib/stats'

describe('牆上的面板', () => {
  it('每件作品都有顏色、星圖上的位置，以及自己的說明', () => {
    expect(TONES).toHaveLength(WORKS.length)
    expect(SPOTS).toHaveLength(WORKS.length)
    expect(WORKS.filter(({ slug }) => !hasWallText(slug))).toEqual([])
  })

  it('畫布上的顏色和 board.css 裡每件作品的顏色一樣', () => {
    const css = readFileSync('src/app/looks/board.css', 'utf8')

    TONES.forEach((tone, index) => {
      expect(css).toMatch(new RegExp(`\\[data-tint="${index + 1}"\\] \\{[^}]*--tone: ${tone};`))
    })
  })

  it('安裝的三輪是先看看、真的裝、再裝一次，每個模組只出現一次', () => {
    expect(COMMANDS[0]).toContain('-n')
    expect(COMMANDS[1]).toBe(COMMANDS[2])
    expect(new Set(MODULES.map(({ name }) => name)).size).toBe(MODULES.length)
  })
})

describe('館藏星圖', () => {
  const groups = WORKS.map(({ slug, name }, index) => {
    const { weekly = [], releases = 0 } = findStats(slug) ?? {}

    return { name, color: TONES[index], at: SPOTS[index], weekly, releases }
  })
  const stars = createStars(createRandom(8), groups)

  it('一次提交一點，不多也不少', () => {
    for (const [index, { slug }] of WORKS.entries()) {
      expect(stars[index].dots).toHaveLength(PROJECTS.find((project) => project.slug === slug)?.commits ?? 0)
    }
  })

  it('大點和發布一樣多；沒有發布過的只有中心那一點', () => {
    for (const [index, { releases }] of groups.entries()) {
      expect(stars[index].dots.filter(({ isBig }) => isBig)).toHaveLength(Math.max(1, releases))
    }
  })

  it('點照日期出現，連線只接到更早的點', () => {
    for (const { dots } of stars) {
      dots.forEach(({ born, parent }, i) => {
        if (!i) return

        expect(born).toBeGreaterThanOrEqual(dots[i - 1].born)
        expect(parent).toBeLessThan(i)
      })
    }
  })

  it('每一點落在它自己的那一週裡', () => {
    expect(birthdays([0, 2, 0, 1]).map((born) => Math.floor(born * 4))).toEqual([1, 1, 3])
    for (const { weekly } of PROJECTS) expect(weekly).toHaveLength(WEEKS.length)
  })
})

describe('咒語', () => {
  it.each(SPELLS)('$error.code：先錯在指出的那一行，改好之後門才開', (spell) => {
    const end = lengthOf(spell)
    const moments = Array.from({ length: 200 }, (_, i) => momentAt(spell, end * i / 199))
    const wrong = moments.findIndex(({ isWrong }) => isWrong)
    const right = moments.findIndex(({ isRight }) => isRight)

    expect(wrong).toBeGreaterThan(0)
    expect(right).toBeGreaterThan(wrong)
    expect(moments.slice(0, right).every(({ open }) => open === 0)).toBe(true)
    expect(moments.at(-1)).toMatchObject({ open: 1, walk: 1 })
    expect(spell.error.line).toBeLessThan(spell.code.length)
    expect(moments.at(-1)?.lines.map(({ text }) => text)).toContain(spell.fix.text)
  })
})
