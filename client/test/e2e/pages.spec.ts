import AxeBuilder from '@axe-core/playwright'
import zh from '../../messages/zh-TW.json' with { type: 'json' }
import { PAGE_PATHS } from '../../src/lib/pages'
import { THEMES } from '../../src/lib/themes'
import { expect, LOCALES, overflow, test } from './fixtures'
import type { Page } from '@playwright/test'

/** 最窄的手機、平板直放、選單剛換排法、很寬的螢幕 */
const OTHER_WIDTHS = [320, 768, 1024, 1920]

for (const locale of LOCALES) {
  for (const path of PAGE_PATHS) {
    test(`${locale}${path} 正常顯示`, async ({ page, isMobile }) => {
      const response = await page.goto(`/${locale}${path}`)

      expect(response?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page).toHaveTitle(/\S/)
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      await expect(page.getByRole('contentinfo')).toBeInViewport()
      expect(await overflow(page)).toBe(0)
      expect(await page.locator('img:not([alt])').count()).toBe(0)
      if (isMobile) return

      for (const width of OTHER_WIDTHS) {
        await page.setViewportSize({ width, height: 800 })
        expect(await overflow(page), `寬度 ${width}`).toBe(0)
      }
    })
  }
}

/** 找出無障礙問題，整理成看得懂的清單 */
async function problems(axe: AxeBuilder) {
  const { violations } = await axe.analyze()

  return violations.map(({ id, nodes }) => ({
    id,
    where: nodes.slice(0, 4).map((node) => `${node.target.join(' ')} ${node.any[0]?.message ?? ''}`),
  }))
}

/** 停用動態後打開，顏色與透明度才不會停在轉場中間 */
async function open(page: Page, path: string, theme: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript((value) => localStorage.setItem('wg-theme', value), theme)
  await page.goto(`/zh-TW${path}`)
  await page.evaluate(() => document.fonts.ready)
}

for (const theme of THEMES) {
  for (const path of ['/', '/works/', '/works/chonkgene/', '/early/', '/data/', '/lab/']) {
    test(`${path} 在${zh.nav.looks[theme].name}沒有無障礙問題`, async ({ page }) => {
      await open(page, path, theme)
      // 點陣字的 0 是底紋，讀得到的是外層的說明文字
      expect(await problems(new AxeBuilder({ page }).exclude('[data-decorative]'))).toEqual([])
    })
  }
}

for (const path of PAGE_PATHS.filter((page) => /^\/early\/./.test(page))) {
  test(`${path} 沒有無障礙問題`, async ({ page }) => {
    await open(page, path, THEMES[0])
    // 舊站的顏色照原樣留著，對比不夠也不改；博物館自己加的上下兩條照樣要檢查。照設計圖新做的兩個作品沒有這個理由
    const ignored = /red|white/.test(path) ? [] : ['color-contrast', 'link-in-text-block']

    expect(await problems(new AxeBuilder({ page }).disableRules(ignored))).toEqual([])
    expect(await problems(new AxeBuilder({ page }).include('body > header').include('body > footer'))).toEqual([])
  })
}
