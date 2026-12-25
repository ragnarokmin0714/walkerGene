import { expect, LOCALES, overflow, test } from './fixtures'

test('站內每個連結和檔案都存在', async ({ request }, { project }) => {
  test.skip(project.name === 'phone', '和畫面寬度無關')

  const queue = LOCALES.map((locale) => `/${locale}/`)
  const seen = new Set(queue)
  const broken: string[] = []

  for (const path of queue) {
    const response = await request.get(path)

    if (response.status() !== 200) broken.push(path)
    if (!response.headers()['content-type']?.startsWith('text/html')) continue

    for (const [, link] of (await response.text()).matchAll(/\s(?:href|src|poster)="(\/[^"#?]*)/g)) {
      if (seen.has(link)) continue

      seen.add(link)
      queue.push(link)
    }
  }

  expect(broken).toEqual([])
  expect(queue.filter((path) => path.endsWith('/')).length).toBeGreaterThan(45)
})

test('切換語言時留在同一頁，外觀和動態設定也不變', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    localStorage.setItem('wg-theme', 'satellite')
    localStorage.setItem('wg-motion', 'off')
  })
  await page.goto('/zh-TW/works/gamegene/')
  if (isMobile) await page.getByRole('button', { name: '開啟選單' }).click()
  await page.getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL('/en/works/gamegene/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'satellite')
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off')
  await expect(page.getByRole('button', { name: 'Look: Satellite' })).toBeVisible()
})

test('從選單走到數據室', async ({ page, isMobile }) => {
  await page.goto('/zh-TW/')
  if (isMobile) await page.getByRole('button', { name: '開啟選單' }).click()
  await page.getByRole('link', { name: '數據室', exact: true }).first().click()
  await expect(page).toHaveURL('/zh-TW/data/')
  await expect(page.getByRole('heading', { level: 1, name: '數據室' })).toBeVisible()
  expect(await overflow(page)).toBe(0)
})

for (const [language, target] of [['zh-TW', '/zh-TW/'], ['en-US', '/en/'], ['ja-JP', '/ja/'], ['fr-FR', '/zh-TW/']]) {
  test.describe(`瀏覽器語言是 ${language}`, () => {
    test.use({ locale: language })

    test(`入口轉到 ${target}`, async ({ page }) => {
      await page.goto('/')
      await expect(page).toHaveURL(target)
    })
  })
}

test('找不到的網址回 404，每種語言都能回入口', async ({ page, watched }) => {
  const response = await page.goto('/zh-TW/nothing-here/')

  expect(response?.status()).toBe(404)
  for (const locale of LOCALES) {
    await expect(page.locator(`section[lang="${locale}"]`).getByRole('link')).toHaveAttribute('href', `/${locale}/`)
  }

  // 瀏覽器會把這一頁自己的 404 狀態記成錯誤，其他錯誤照樣不行
  watched.problems = watched.problems.filter((problem) => !problem.includes('404 (Not Found)'))
})
