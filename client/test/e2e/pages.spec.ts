import AxeBuilder from '@axe-core/playwright'
import { PAGE_PATHS } from '../../src/lib/pages'
import { expect, LOCALES, overflow, test } from './fixtures'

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

for (const theme of ['night', 'day']) {
  for (const path of ['/', '/works/', '/works/chonkgene/', '/early/', '/early/chaser/', '/data/', '/lab/']) {
    test(`${path} 在${theme === 'night' ? '夜間館' : '日間館'}沒有無障礙問題`, async ({ page }) => {
      // 停用動態，顏色與透明度才不會停在轉場中間
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('wg-theme', value), theme)
      await page.goto(`/zh-TW${path}`)
      await page.evaluate(() => document.fonts.ready)

      // 點陣字的 0 是底紋，讀得到的是外層的說明文字
      const { violations } = await new AxeBuilder({ page }).exclude('[data-decorative]').analyze()

      expect(violations.map(({ id, nodes }) => ({
        id,
        where: nodes.slice(0, 4).map((node) => `${node.target.join(' ')} ${node.any[0]?.message ?? ''}`),
      }))).toEqual([])
    })
  }
}
