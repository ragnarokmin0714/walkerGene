import { AxeBuilder } from '@axe-core/playwright'
import { expect, LOCALES, overflow, test } from './fixtures'

const EFFECTS = ['commit-map', 'spell-check', 'bezier-desk', 'memory-scan', 'resume-bars', 'ad-veil', 'module-run'] as const

test.beforeEach(({ page }) => page.addInitScript(() => {
  if (!localStorage.getItem('wg-theme')) localStorage.setItem('wg-theme', 'board')
}))

test('團隊看板的入口是一整面牆：每一塊都畫得出來，名字點得進作品', async ({ page }) => {
  await page.goto('/zh-TW/')

  const wall = page.locator('[data-slot="board-wall"]')

  await expect(wall.getByRole('heading', { level: 2 })).toHaveCount(8)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

  for (const effect of EFFECTS) {
    const canvas = wall.locator(`canvas[data-effect="${effect}"]`)

    await canvas.scrollIntoViewIfNeeded()
    await expect(canvas).toHaveAttribute('data-state', 'ready')
  }

  // 畫布的高度曾經算進那一列，每次重設大小都把面板再撐高一點
  const tallest = await wall.locator('[data-slot="wall-panel"]')
    .evaluateAll((panels) => Math.max(...panels.map((panel) => panel.getBoundingClientRect().height)))

  expect(tallest).toBeLessThan(700)

  await wall.getByRole('heading', { name: 'reelgene' }).getByRole('link').click()
  await expect(page).toHaveURL(/\/works\/reelgene\/$/)
})

test('牆只在團隊看板出現；別的外觀還是球和清單，也不會下載牆上的特效', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'night'))
  await page.goto('/zh-TW/')
  await expect(page.locator('canvas[data-effect="orbit-globe"]')).toHaveAttribute('data-state', 'ready')
  await expect(page.locator('[data-slot="board-wall"]')).toBeHidden()
  await expect(page.locator('canvas[data-effect="commit-map"]')).toHaveAttribute('data-state', 'waiting')
})

test('星圖：指到圖例，鏡頭就拉近那一團；抓著時間軸可以往回拉', async ({ page }) => {
  // 停用動態時，畫面只在有人動的時候才會變
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/zh-TW/')

  const canvas = page.locator('canvas[data-effect="commit-map"]')
  const picture = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())

  await expect(canvas).toHaveAttribute('data-state', 'ready')

  const whole = await picture()

  await page.locator('.star-legend').getByRole('link', { name: /GameGene/ }).focus()
  await expect.poll(picture).not.toBe(whole)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')

  const box = await canvas.boundingBox()

  if (!box) throw new Error('星圖沒有大小')

  const before = await picture()

  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height - 24)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height - 24)
  await page.mouse.up()
  await expect.poll(picture).not.toBe(before)
})

for (const locale of LOCALES) {
  test(`${locale}：牆在各種寬度都不超出畫面，也通過無障礙檢查`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/${locale}/`)

    for (const width of [320, 390, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      expect(await overflow(page), `${width}px`).toBe(0)
    }

    const { violations } = await new AxeBuilder({ page }).analyze()

    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(' ')}`)).toEqual([])
  })
}
