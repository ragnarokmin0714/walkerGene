import zh from '../../messages/zh-TW.json' with { type: 'json' }
import { isDark, THEMES } from '../../src/lib/themes'
import { expect, LOCALES, test } from './fixtures'

test('從選單換成每一種外觀，重新整理後還記得', async ({ page }) => {
  await page.goto('/zh-TW/works/')

  const html = page.locator('html')
  const menu = page.getByRole('radiogroup', { name: '外觀' })

  await expect(html).toHaveAttribute('data-theme', THEMES[0])

  // 從第二種開始，最後回到預設的那一種
  for (const theme of [...THEMES.slice(1), THEMES[0]]) {
    const { name } = zh.nav.looks[theme]

    await page.getByRole('button', { name: /^外觀：/ }).click()
    await menu.getByText(name, { exact: true }).click()
    await expect(html).toHaveAttribute('data-theme', theme)
    expect(await html.evaluate((element) => element.classList.contains('dark'))).toBe(isDark(theme))
    // 轉場結束才會把整頁的記號拿掉
    await expect(html).not.toHaveAttribute('data-transition')
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', theme)
    await expect(page.getByRole('button', { name: `外觀：${name}` })).toBeVisible()
  }
})

test('外觀選單用鍵盤就能操作', async ({ page }) => {
  await page.goto('/zh-TW/works/')
  await page.getByRole('button', { name: '外觀：論文稿' }).focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('radio', { name: '論文稿' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '外觀：夜間館' })).toBeFocused()
})

for (const [theme, effect, strip] of [
  ['intercept', 'signal-scope', '.status-bar'],
  ['satellite', 'orbit-track', '.status-bar'],
  ['board', 'file-graph', '.ticker'],
  ['thesis', 'paper-wheel', '.walkers'],
] as const) {
  test(`${zh.nav.looks[theme].name}：儀器畫得出來，最下面那一條不蓋住頁尾`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('wg-theme', value), theme)
    await page.goto('/zh-TW/works/')
    await expect(page.locator(`.instrument canvas[data-effect="${effect}"]`)).toHaveAttribute('data-state', 'ready')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

    const footer = await page.getByRole('contentinfo').boundingBox()
    const bar = await page.locator(strip).boundingBox()

    expect(footer && bar && footer.y + footer.height <= bar.y + 1).toBe(true)
  })
}

test('團隊看板：每個展區是看板上不同的一塊，螢幕以外都是紙面', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'board'))

  for (const [hall, effect] of [['early', 'app-wipe'], ['data', 'tick-dial'], ['lab', 'card-links']]) {
    await page.goto(`/zh-TW/${hall}/`)
    await expect(page.locator(`.instrument canvas[data-effect="${effect}"]`)).toHaveAttribute('data-state', 'ready')
  }

  const background = (selector: string) => page.locator(selector).first()
    .evaluate((element) => getComputedStyle(element).backgroundColor)
  const paper = 'rgb(240, 236, 209)'

  expect(await background('[data-slot="lab-console"]')).toBe(paper)
  expect(await background('[role="tabpanel"] .dark')).not.toBe(paper)
})

test('論文稿：每個展區附一張圖；數據室的圖印在紙上，特效室的螢幕維持原色', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'thesis'))

  const filter = (selector: string) => page.locator(selector).first()
    .evaluate((element) => getComputedStyle(element).filter)

  for (const [hall, effect] of [['early', 'halftone-diff'], ['data', 'sample-traces'], ['lab', 'drift-dashes']]) {
    await page.goto(`/zh-TW/${hall}/`)
    await expect(page.locator(`.instrument canvas[data-effect="${effect}"]`)).toHaveAttribute('data-state', 'ready')
    if (hall === 'data') expect(await filter('[data-slot="vitrine"] .dark')).toContain('invert')
  }

  expect(await filter('[role="tabpanel"] .dark, [role="tabpanel"].dark')).toBe('none')
})

test('論文稿的入口：球在紙輪的正中央，照樣按得到', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'thesis'))
  await page.goto('/zh-TW/')

  const effects = ['paper-wheel', 'orbit-globe']

  for (const effect of effects) {
    await expect(page.locator(`canvas[data-effect="${effect}"]`)).toHaveAttribute('data-state', 'ready')
  }

  const { gap, onTop } = await page.evaluate((names) => {
    const [wheel, globe] = names.map((name) => {
      const { x, y, width, height } = (document.querySelector(`canvas[data-effect="${name}"]`) as Element).getBoundingClientRect()

      return [x + width / 2, y + height / 2]
    })

    return {
      gap: Math.hypot(wheel[0] - globe[0], wheel[1] - globe[1]),
      onTop: document.elementFromPoint(globe[0], globe[1])?.getAttribute('data-effect'),
    }
  }, effects)

  expect(gap).toBeLessThan(2)
  expect(onTop).toBe('orbit-globe')
})

test('夜間館沒有多出來的儀器和背景要畫', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wg-theme', 'night'))
  await page.goto('/zh-TW/works/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('.instrument canvas, .backdrop canvas')).toHaveCount(0)
  await expect(page.locator('.status-bar')).toBeHidden()
  await expect(page.locator('.ticker')).toBeHidden()
  await expect(page.locator('.walkers')).toBeHidden()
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

for (const locale of LOCALES) {
  test(`${locale} 第一次進站只下載論文稿用的那一套字型`, async ({ page }) => {
    const fonts = new Set<string>()

    page.on('request', (request) => {
      if (request.resourceType() === 'font') fonts.add(request.url())
    })
    await page.goto(`/${locale}/`)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.fonts.check('800 1rem "JetBrains Mono"'))).toBe(true)
    expect([...fonts]).toHaveLength(1)
  })
}

for (const [locale, other] of [['zh-TW', 'ja'], ['ja', 'zh-TW']]) {
  test(`${locale} 的標題用館內的字型，不下載另一種語言的`, async ({ page }) => {
    const fonts: string[] = []

    // 論文稿的標題用系統的黑體，夜間館才用得到這套字型
    await page.addInitScript(() => localStorage.setItem('wg-theme', 'night'))
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fonts.push(request.url())
    })
    await page.goto(`/${locale}/`)
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate((family) => document.fonts.check(`900 1rem "${family}"`), `Headline ${locale}`)).toBe(true)
    expect(fonts.some((url) => url.includes(`headline-${locale}.`))).toBe(true)
    expect(fonts.filter((url) => url.includes(`-${other}.`))).toEqual([])
  })
}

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
