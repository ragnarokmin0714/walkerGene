import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, overflow, test } from './fixtures'

/** 原始頁面對照：每一頁都是獨立的 HTML，不經過 Next.js；fixtures 會檢查主控台錯誤、CSP 違規和外連 */
const names = readdirSync(path.resolve(import.meta.dirname, '../../out/refs'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name)

test('索引列出二十五支影片，每一條連結都打得開', async ({ page, request }) => {
  await page.goto('/refs/index.html')
  await expect(page.getByRole('listitem')).toHaveCount(25)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')

  const links = await page.getByRole('link').evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href))

  expect(new Set(links).size).toBe(names.length)
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200)
})

for (const name of names) {
  test(`${name} 畫得出來，會動，字型也載得到`, async ({ page }) => {
    await page.goto(`/refs/${name}/index.html`)
    await expect(page.locator('canvas:visible, svg:visible').first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    await page.waitForTimeout(600)

    // 被 CSP 擋下的字型會停在 error
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready

      return [...document.fonts].map(({ family, status }) => `${family} ${status}`)
    })

    expect(fonts.length).toBeGreaterThan(0)
    expect(fonts.filter((font) => font.endsWith('error'))).toEqual([])
  })
}

test('web24：按哪一格，哪一格就放到大畫面', async ({ page }) => {
  await page.goto('/refs/web24/index.html')

  const tile = page.getByRole('button', { name: 'Backtest' })

  await tile.click()
  await expect(tile).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#title')).toHaveText('Backtest')
  await expect(page.locator('#stage canvas')).toHaveCount(1)
})

test('web22：碗走到哪一步，旁邊就輪到哪個幫手', async ({ page }) => {
  await page.goto('/refs/web22/index.html')
  await expect(page.locator('#who')).toHaveText('Ask Catcher')
  await expect(page.locator('#who')).toHaveText('Ask Sieve', { timeout: 20_000 })
  await expect(page.locator('#cards .on')).toContainText('Sieve')
})
