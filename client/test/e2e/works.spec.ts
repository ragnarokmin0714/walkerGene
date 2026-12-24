import { WORK_KINDS, WORKS } from '../../src/content/works'
import { expect, test } from './fixtures'

test('分類篩選只留下那一類，件數和標示的相同', async ({ page }) => {
  await page.goto('/zh-TW/works/')

  const buttons = page.getByRole('group', { name: '分類' }).getByRole('button')
  const titles = page.getByRole('main').getByRole('heading', { level: 2 })

  await expect(titles).toHaveCount(WORKS.length)

  for (const [index, kind] of WORK_KINDS.entries()) {
    const expected = WORKS.filter((work) => work.kind === kind).map(({ name }) => name)
    const button = buttons.nth(index + 1)

    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(button).toContainText(String(expected.length))
    await expect(titles).toHaveText(expected)
  }

  await buttons.first().click()
  await expect(titles).toHaveCount(WORKS.length)
})

test('按下開始之前不連外，之後關在 sandbox 裡', async ({ page, watched }) => {
  const [work] = WORKS.filter(({ demo }) => demo)
  const url = work.demo?.url ?? ''

  await page.route(url, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: '<title>試玩</title>' }))
  await page.goto(`/zh-TW/works/${work.slug}/`)
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(watched.outside).toEqual([])

  await page.getByRole('button', { name: '開始' }).click()

  const frame = page.locator('iframe')

  await expect(frame).toHaveAttribute('src', url)
  await expect(frame).toHaveAttribute('sandbox', /allow-scripts/)
  await expect(frame).not.toHaveAttribute('sandbox', /allow-top-navigation/)
  await expect.poll(() => watched.outside).toEqual([url])
  watched.outside = []
})

test('短片看得到才播放，停用動態就停住', async ({ page }) => {
  await page.addInitScript(() => {
    const calls: string[] = []

    Object.assign(window, { videoCalls: calls })
    HTMLMediaElement.prototype.play = () => {
      calls.push('play')

      return Promise.resolve()
    }
    HTMLMediaElement.prototype.pause = () => {
      calls.push('pause')
    }
  })
  await page.goto('/zh-TW/works/chonkgene/')

  const lastCall = () => page.evaluate(() => (Reflect.get(window, 'videoCalls') as string[]).at(-1))

  await page.locator('video').first().scrollIntoViewIfNeeded()
  await expect.poll(lastCall).toBe('play')
  await page.getByRole('button', { name: '停止動態效果' }).click()
  await expect.poll(lastCall).toBe('pause')
})
