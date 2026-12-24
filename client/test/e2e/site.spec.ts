import { expect, LOCALES, test } from './fixtures'

test('換成日間館後，重新整理仍然是日間館', async ({ page }) => {
  await page.goto('/zh-TW/')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('button', { name: '開燈，換成日間館' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await expect(page.getByRole('button', { name: '關燈，換成夜間館' })).toBeVisible()
})

test('日間館的展櫃仍然用夜間館的展區色', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'day'))
  await page.goto('/zh-TW/data/')

  const hallColor = (selector: string) => page.locator(selector).first()
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--hall').trim())

  expect(await hallColor('[data-hall] .dark')).not.toBe(await hallColor('[data-hall="data"]'))
})

test('拖動成長圖的滑桿，合計跟著變', async ({ page }) => {
  await page.goto('/zh-TW/data/')

  const slider = page.getByRole('slider', { name: '選擇週' })
  const total = page.locator('section', { has: slider }).getByText('合計').locator('..')
  const latest = await total.textContent()

  await slider.focus()
  await page.keyboard.press('Home')
  await expect(total).not.toHaveText(latest ?? '')
  await page.keyboard.press('End')
  await expect(total).toHaveText(latest ?? '')
})

test('中文標題用的是館內的字型', async ({ page }) => {
  await page.goto('/zh-TW/')
  await page.evaluate(() => document.fonts.ready)

  const loaded = await page.evaluate(() =>
    [...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family))

  expect(loaded.length).toBeGreaterThanOrEqual(3)
})

for (const locale of LOCALES) {
  test(`工作室的字都放得進房間裡（${locale}）`, async ({ page }) => {
    await page.goto(`/${locale}/data/`)

    const rooms = page.locator('.room')

    await expect(rooms).toHaveCount(7)
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await rooms.evaluateAll((elements) => elements
        .filter((element) => element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth)
        .map((element) => element.textContent)), `寬度 ${width}`).toEqual([])
    }
  })
}

test('工作室的房間通往那件作品', async ({ page }) => {
  await page.goto('/zh-TW/data/')
  await page.locator('.room', { hasText: 'reelgene' }).click()
  await expect(page).toHaveURL('/zh-TW/works/reelgene/')
})

test('門口的跑馬燈有文字說明，內容來自館藏與統計', async ({ page }) => {
  await page.goto('/zh-TW/')

  const sign = page.getByRole('img', { name: /^歡迎光臨行者基因博物館。全年無休，免門票。/ })

  await sign.scrollIntoViewIfNeeded()
  await expect(sign).toHaveAttribute('data-state', 'ready')
  await expect(sign).toHaveAttribute('aria-label', /Borrowborne、graphicgene。這週最忙的是 \S+，提交 \d+ 次/)
})
