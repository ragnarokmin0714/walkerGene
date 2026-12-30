import sharp from 'sharp'
import { EXHIBIT_GROUPS, EXHIBITS, type Exhibit } from '../../src/content/exhibits'
import { countFrames, expect, framesIn, test } from './fixtures'
import type { Locator, Page } from '@playwright/test'

/** 畫面上顏色的起伏；一片空白時是 0 */
async function contrast(target: Locator): Promise<number> {
  const { channels } = await sharp(await target.screenshot()).removeAlpha().stats()

  return Math.max(...channels.map(({ stdev }) => stdev))
}

/** 一定要有 WebGL 的展品，以及需要哪一版；瀏覽器沒有時會改放說明，由最後一個測試檢查 */
const WEBGL: Partial<Record<Exhibit, 'webgl' | 'webgl2'>> = {
  metaballs: 'webgl', inkSmoke: 'webgl', aerialScan: 'webgl', houseModel: 'webgl2',
}

const canDraw = (page: Page, id: Exhibit): Promise<boolean> =>
  page.evaluate((kind) => !kind || Boolean(document.createElement('canvas').getContext(kind)), WEBGL[id])

for (const id of EXHIBITS) {
  test(`${id} 直接用網址打開，畫得出東西，滑桿拉到兩端也不出錯`, async ({ page }) => {
    // 沒有顯示卡時 WebGL 由 CPU 計算，忙的時候要多等一下
    test.slow()
    await page.goto(`/zh-TW/lab/#${id}`)

    const panel = page.getByRole('tabpanel')
    const canvas = panel.locator('canvas')

    if (!await canDraw(page, id)) {
      await expect(panel).toContainText('這個瀏覽器畫不出這個特效。')
      test.skip(true, '這個瀏覽器沒有 WebGL')
    }

    await expect(page.locator(`#tab-${id}`)).toHaveAttribute('aria-selected', 'true')
    await expect(panel).toHaveAttribute('aria-labelledby', `tab-${id}`)
    await expect(canvas).toHaveAttribute('data-state', 'ready')
    await expect.poll(() => contrast(canvas), { timeout: 15_000 }).toBeGreaterThan(4)

    for (const slider of await panel.getByRole('slider').all()) {
      await slider.focus()

      for (const [key, end] of [['Home', 'min'], ['End', 'max']] as const) {
        await page.keyboard.press(key)
        await expect(slider).toHaveValue(await slider.getAttribute(end) ?? '')
        await expect(canvas).toHaveAttribute('data-state', 'ready')
      }
    }
  })
}

test('分類篩選：正在看的還在就留著，不在就從第一件開始', async ({ page }) => {
  await page.goto('/zh-TW/lab/#candles')

  const filter = page.getByRole('group', { name: '分類' })
  const tabs = page.getByRole('tab')
  const pick = (name: RegExp) => filter.getByRole('button', { name }).click()

  await expect(page.locator('#tab-candles')).toHaveAttribute('aria-selected', 'true')
  await pick(/走勢圖表/)
  await expect(tabs).toHaveCount(EXHIBIT_GROUPS.charts.length)
  await expect(page.locator('#tab-candles')).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(/#candles$/)

  await pick(/儀器圖紙/)
  await expect(tabs).toHaveCount(EXHIBIT_GROUPS.gauges.length)
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveURL(new RegExp(`#${EXHIBIT_GROUPS.gauges[0]}$`))

  // 方向鍵只在這一組裡繞
  await tabs.first().focus()
  await page.keyboard.press('ArrowUp')
  await expect(page).toHaveURL(new RegExp(`#${EXHIBIT_GROUPS.gauges.at(-1)}$`))

  await pick(/全部/)
  await expect(tabs).toHaveCount(EXHIBITS.length)
  await expect(page.locator(`#tab-${EXHIBIT_GROUPS.gauges.at(-1)}`)).toHaveAttribute('aria-selected', 'true')
})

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

  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-flowLines')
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
  await page.locator('#tab-twistStrands').click()
  await expect(code).toContainText('<TwistStrands')
})

test('不能用剪貼簿時改成幫忙選取', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/zh-TW/lab/#phaseFan')

  const panel = page.getByRole('tabpanel')

  // 網址指定的展品要等程式啟動後才會換上來
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-phaseFan')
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

test('停用動態時，房子仍然可以拖曳轉動', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/zh-TW/lab/#houseModel')
  test.skip(!await canDraw(page, 'houseModel'), '這個瀏覽器沒有 WebGL 2')

  const canvas = page.getByRole('tabpanel').locator('canvas')

  await expect(canvas).toHaveAttribute('data-state', 'ready')
  await expect.poll(() => contrast(canvas), { timeout: 15_000 }).toBeGreaterThan(4)

  const before = await canvas.screenshot()

  await canvas.hover()
  await page.mouse.down()
  await page.mouse.move(500, 400)
  await page.mouse.up()
  expect((await canvas.screenshot()).equals(before)).toBe(false)
})

test('離開特效室後，動畫迴圈全部停掉', async ({ page }) => {
  await countFrames(page)
  // 論文稿每一頁都有走動的小人；夜間館沒有背景動畫，才看得出是不是特效室的沒停
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'night'))
  await page.goto('/zh-TW/lab/')
  await expect(page.getByRole('tabpanel').locator('canvas')).toHaveAttribute('data-state', 'ready')
  await expect.poll(() => framesIn(page)).toBeGreaterThan(3)
  await page.getByRole('link', { name: '作品', exact: true }).first().click()
  await expect(page).toHaveURL('/zh-TW/works/')
  await expect.poll(() => framesIn(page)).toBe(0)
})

test('瀏覽器畫不出來時說明原因，不留一塊空白，也不當成程式錯誤', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/zh-TW/lab/#metaballs')
  await expect(page.getByRole('tabpanel')).toContainText('這個瀏覽器畫不出這個特效。')
  await expect(page.getByRole('tab')).toHaveCount(EXHIBITS.length)
})
