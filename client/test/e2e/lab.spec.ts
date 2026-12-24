import sharp from 'sharp'
import { EXHIBITS } from '../../src/content/exhibits'
import { countFrames, expect, framesIn, test } from './fixtures'
import type { Locator, Page } from '@playwright/test'

/** 畫面上顏色的起伏；一片空白時是 0 */
async function contrast(target: Locator): Promise<number> {
  const { channels } = await sharp(await target.screenshot()).removeAlpha().stats()

  return Math.max(...channels.map(({ stdev }) => stdev))
}

const hasWebgl = (page: Page): Promise<boolean> =>
  page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')))

for (const id of EXHIBITS) {
  test(`${id} 直接用網址打開，畫得出東西`, async ({ page, watched }) => {
    await page.goto(`/zh-TW/lab/#${id}`)

    // 融球一定要有 WebGL；沒有時會改放說明，由最後一個測試檢查
    if (id === 'metaballs' && !await hasWebgl(page)) {
      await expect(page.getByRole('tabpanel')).toContainText('這個瀏覽器畫不出這個特效。')
      watched.problems.length = 0
      test.skip(true, '這個瀏覽器沒有 WebGL')
    }

    const panel = page.getByRole('tabpanel')

    await expect(page.locator(`#tab-${id}`)).toHaveAttribute('aria-selected', 'true')
    await expect(panel).toHaveAttribute('aria-labelledby', `tab-${id}`)
    await expect(panel.locator('canvas')).toHaveAttribute('data-state', 'ready')
    await expect.poll(() => contrast(panel.locator('canvas'))).toBeGreaterThan(4)
  })
}

test('方向鍵在清單上移動，頭尾相接，網址跟著換', async ({ page }) => {
  await page.goto('/zh-TW/lab/')

  const tabs = page.getByRole('tab')
  const last = EXHIBITS.length - 1

  await tabs.first().focus()
  await page.keyboard.press('ArrowUp')
  await expect(tabs.nth(last)).toBeFocused()
  await expect(tabs.nth(last)).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(new RegExp(`#${EXHIBITS[last]}$`))
  await page.keyboard.press('ArrowDown')
  await expect(tabs.first()).toBeFocused()
  await expect(page).toHaveURL(new RegExp(`#${EXHIBITS[0]}$`))
  await expect(page.locator('[role=tab][aria-selected=true]')).toHaveCount(1)
})

test('滑桿和種子會改變設定，還原會回到一開始', async ({ page }) => {
  await page.goto('/zh-TW/lab/')

  const seed = page.getByRole('spinbutton', { name: '種子' })
  const slider = page.getByRole('slider').first()
  const [initialSeed, initialValue] = [await seed.inputValue(), await slider.inputValue()]

  await slider.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(slider).not.toHaveValue(initialValue)
  await seed.fill('1234')
  await expect(page.getByRole('tabpanel').locator('canvas')).toHaveAttribute('data-state', 'ready')
  await page.getByRole('button', { name: '還原' }).click()
  await expect(seed).toHaveValue(initialSeed)
  await expect(slider).toHaveValue(initialValue)
})

test('程式碼跟著設定變，可以複製；換展品時維持展開', async ({ page }) => {
  await page.addInitScript(() => {
    const copied: string[] = []

    Object.assign(window, { copied })
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (text: string) => Promise.resolve(copied.push(text)) },
    })
  })
  await page.goto('/zh-TW/lab/#flowLines')

  const panel = page.getByRole('tabpanel')
  const code = panel.locator('pre')

  await expect(code).toBeHidden()
  await panel.getByText('這組設定的程式碼').click()
  await expect(code).toContainText('<FlowLines')
  await page.getByRole('spinbutton', { name: '種子' }).fill('1234')
  await expect(code).toContainText('seed: 1234')

  await panel.getByRole('button', { name: '複製' }).click()
  await expect(panel.getByRole('button', { name: '已複製' })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied)).toEqual([await code.textContent()])

  await page.getByRole('button', { name: '還原' }).click()
  await expect(panel.getByRole('button', { name: '複製', exact: true })).toBeVisible()
  await page.locator('#tab-neuralSphere').click()
  await expect(code).toContainText('<NeuralSphere')
})

test('不能用剪貼簿時改成幫忙選取', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/zh-TW/lab/#phaseFan')

  const panel = page.getByRole('tabpanel')

  await panel.getByText('這組設定的程式碼').click()
  await panel.getByRole('button', { name: '複製' }).click()
  await expect(panel.getByRole('button', { name: '已選取，請自行複製' })).toBeVisible()
  expect(await page.evaluate(() => String(getSelection()))).toContain('<PhaseFan')
})

test('停用動態時只畫一張靜止畫面；按播放才會動，重新整理後記得', async ({ page }) => {
  await countFrames(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/zh-TW/lab/')

  const canvas = page.getByRole('tabpanel').locator('canvas')

  await expect(canvas).toHaveAttribute('data-state', 'ready')
  await expect.poll(() => contrast(canvas)).toBeGreaterThan(4)
  await expect.poll(() => framesIn(page)).toBe(0)

  await page.getByRole('button', { name: '播放動態效果' }).click()
  await expect.poll(() => framesIn(page)).toBeGreaterThan(3)

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'on')
  await expect.poll(() => framesIn(page)).toBeGreaterThan(3)
})

test('停用動態時拉滑桿，畫面仍然直接換成新的值', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const id of ['pixelNumber', 'chargeBar', 'rollingNumber']) {
    await page.goto('/zh-TW/')
    await page.goto(`/zh-TW/lab/#${id}`)

    const canvas = page.getByRole('tabpanel').locator('canvas')

    await expect(canvas).toHaveAttribute('data-state', 'ready')

    const before = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())

    await page.getByRole('slider').first().focus()
    await page.keyboard.press('Home')
    await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL()), id).not.toBe(before)
  }
})

test('離開特效室後，動畫迴圈全部停掉', async ({ page }) => {
  await countFrames(page)
  await page.goto('/zh-TW/lab/')
  await expect(page.getByRole('tabpanel').locator('canvas')).toHaveAttribute('data-state', 'ready')
  await expect.poll(() => framesIn(page)).toBeGreaterThan(3)
  await page.getByRole('link', { name: '作品', exact: true }).first().click()
  await expect(page).toHaveURL('/zh-TW/works/')
  await expect.poll(() => framesIn(page)).toBe(0)
})

test('瀏覽器畫不出來時說明原因，不留一塊空白', async ({ page, watched }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/zh-TW/lab/#metaballs')
  await expect(page.getByRole('tabpanel')).toContainText('這個瀏覽器畫不出這個特效。')
  await expect(page.getByRole('tab')).toHaveCount(EXHIBITS.length)

  expect(watched.problems.every((problem) => /^[a-z-]+: Error/.test(problem))).toBe(true)
  watched.problems.length = 0
})
