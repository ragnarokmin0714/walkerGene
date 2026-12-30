import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { SPECIMENS } from '@/components/lab/specimens'
import { GALLERY_PHOTOS, PAGE_DESCRIPTIONS, PAGE_TITLES } from '@/content/draft-pages'
import { DRAFT_QUESTIONS } from '@/content/draft-questions'
import { RED_DRAFT, RED_TEXT, WHITE_DRAFT, WHITE_TEXT } from '@/content/drafts'
import { EARLY_WORKS } from '@/content/early'
import { EXHIBITS } from '@/content/exhibits'
import fonts from '@/content/font-subsets.json'
import manifest from '@/content/media.json'
import { PHOTO_SHAPES, PHOTOS } from '@/content/photos'
import records from '@/content/photos.json'
import { CHASER, PERSONAL_SITE } from '@/content/restorations'
import { WORKS } from '@/content/works'
import { SERIES_COLORS } from '@/lib/series'
import { PROJECTS, WEEKS } from '@/lib/stats'
import en from '../../messages/en.json'
import exhibitsEn from '../../messages/exhibits/en.json'
import exhibitsJa from '../../messages/exhibits/ja.json'
import exhibitsZh from '../../messages/exhibits/zh-TW.json'
import ja from '../../messages/ja.json'
import zh from '../../messages/zh-TW.json'
import { FONT_LOCALES, FONT_SETS, fontCharacters } from '../../scripts/font-characters.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
const LANGUAGES = { zh, en, ja }
const EXHIBIT_TEXTS = { zh: exhibitsZh, en: exhibitsEn, ja: exhibitsJa }

const isUnique = (items: readonly string[]) => new Set(items).size === items.length

/** public/ 底下缺了哪些檔案 */
const missingFiles = (folder: string, files: readonly string[]) =>
  files.filter((file) => !existsSync(path.join(ROOT, 'public', folder, file)))

describe('館藏', () => {
  it('每件作品都有統計資料，順序也相同', () => {
    expect(PROJECTS.map(({ slug }) => slug)).toEqual(WORKS.map(({ slug }) => slug))
    expect(isUnique(WORKS.map(({ slug }) => slug))).toBe(true)
  })

  it('每個專案都有自己的圖表顏色', () => {
    expect(SERIES_COLORS.length).toBeGreaterThanOrEqual(PROJECTS.length)
    expect(isUnique(SERIES_COLORS)).toBe(true)
  })

  it('每週的數字和時間軸一樣長，加起來等於提交總數', () => {
    for (const { slug, weekly, growth, commits } of PROJECTS) {
      expect(weekly, slug).toHaveLength(WEEKS.length)
      expect(growth, slug).toHaveLength(WEEKS.length)
      expect(weekly.reduce((total, count) => total + count, 0), slug).toBe(commits)
    }
  })

  it('用到的圖片都轉好檔了', () => {
    const used = WORKS.flatMap(({ images }) => images.map(({ id }) => id))
    const entries = Object.entries<{ width: number, widths?: number[] }>(manifest)

    expect(used.filter((id) => !(id in manifest))).toEqual([])
    // 代表圖要掛在展架上，也會當分享預覽，不能是影片
    expect(WORKS.filter(({ images: [{ id }] }) => !entries.find(([name]) => name === id)?.[1].widths)).toEqual([])

    for (const [id, { widths }] of entries) {
      const files = widths
        ? widths.flatMap((width) => [`${id}-${width}.avif`, `${id}-${width}.webp`])
        : [`${id}.mp4`, `${id}.webp`]

      expect(missingFiles('media', files), id).toEqual([])
    }
  })

  it('對外連結一律用 https', () => {
    const links = WORKS.flatMap(({ demo, source }) => [demo?.url, source]).filter((link) => link !== undefined)

    expect(links.filter((link) => !link.startsWith('https://'))).toEqual([])
  })

  it('內容裡沒有電話或電子郵件', () => {
    const drafts = [RED_DRAFT, RED_TEXT, WHITE_DRAFT, WHITE_TEXT, PAGE_TITLES, PAGE_DESCRIPTIONS, GALLERY_PHOTOS, DRAFT_QUESTIONS]
    const text = JSON.stringify([WORKS, EARLY_WORKS, CHASER, PERSONAL_SITE, drafts, PHOTOS, LANGUAGES, EXHIBIT_TEXTS])

    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/)
    expect(text).not.toMatch(/\(?0\d{1,2}\)?[-\s]\d{3,4}[-\s]?\d{3,4}/)
  })
})

describe('還原舊站用的照片', () => {
  const photos = Object.entries(PHOTOS)

  it('每一張都查過授權：只有 CC0 和公有領域，出處在 Wikimedia Commons', () => {
    // all 是把幾張縮小拼起來的圖，不是單獨的照片
    expect(Object.keys(records).sort()).toEqual([...Object.keys(PHOTOS), 'all'].sort())

    for (const [id] of photos) {
      const { author, license, page } = records[id as keyof typeof PHOTOS]

      expect(['CC0 1.0', 'Public domain'], id).toContain(license)
      expect(author.trim(), id).not.toBe('')
      expect(page, id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    }
  })

  it('每一種寬度都有檔案；大小和版位不合時執行 pnpm photos', () => {
    for (const [id, { shape }] of photos) {
      const { widths } = records[id as keyof typeof PHOTOS]
      const files = widths.map((width) => `${id}-${width}.avif`)

      expect(widths, id).toEqual([...PHOTO_SHAPES[shape].widths])
      expect(missingFiles('media/photos', [...files, `${id}-${widths[0]}.webp`]), id).toEqual([])
    }
  })
})

describe('特效室', () => {
  it('輪盤、清單和每種語言的說明對得起來', () => {
    expect(SPECIMENS.map(({ id }) => id)).toEqual([...EXHIBITS])

    expect(isUnique(EXHIBITS)).toBe(true)

    for (const [language, texts] of Object.entries(EXHIBIT_TEXTS)) {
      expect(Object.keys(texts), language).toEqual([...EXHIBITS])
    }
  })

  it('滑桿的初始值落在範圍與刻度上，而且有名稱', () => {
    for (const { id, sliders } of SPECIMENS) {
      expect(isUnique(sliders.map(({ key }) => key)), id).toBe(true)

      for (const { key, min, max, step, initial } of sliders) {
        const steps = (initial - min) / step

        expect(initial, `${id}.${key}`).toBeGreaterThanOrEqual(min)
        expect(initial, `${id}.${key}`).toBeLessThanOrEqual(max)
        expect(steps, `${id}.${key}`).toBeCloseTo(Math.round(steps))
        expect(zh.lab.sliders, `${id}.${key}`).toHaveProperty(key)
      }
    }
  })
})

describe('字型子集', () => {
  const sets = Object.keys(FONT_SETS) as (keyof typeof fonts)[]
  const locales = FONT_LOCALES as (keyof typeof fonts.headline.files)[]

  it.each(sets.flatMap((set) => locales.map((locale) => [set, locale] as const)))(
    '%s（%s）收了用到的每一個字；少字時執行 pnpm fonts',
    async (set, locale) => {
      const { file, characters } = fonts[set].files[locale]
      const missing = [...await fontCharacters(set, locale)].filter((character) => !characters.includes(character))

      expect(missing).toEqual([])
      expect(missingFiles('fonts', [file])).toEqual([])
    },
  )
})
