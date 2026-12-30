import { AGENTS } from '../../src/content/chaser'
import { SITE_PHOTOS, SLIDES } from '../../src/content/personal-site'
import { PHOTOS } from '../../src/content/photos'
import { SECRET_CODE } from '../../src/lib/secret-code'
import { LIGHT_THEMES, THEMES } from '../../src/lib/themes'
import { expect, overflow, test } from './fixtures'

const CHASER = '/zh-TW/early/chaser/'
const PERSONAL = '/zh-TW/early/walkergene/'
/** 外觀最可能影響到的樣式 */
const STYLES = [
  'color', 'background-color', 'background-image', 'box-shadow', 'width', 'height',
  'font-family', 'font-size', 'font-weight', 'font-variant-ligatures', 'letter-spacing', 'line-height', 'text-transform',
]

test('換外觀只換博物館自己的部分，舊站一點都不變', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const path of [CHASER, PERSONAL, `${PERSONAL}gallery/`, `${PERSONAL}travel/`, '/zh-TW/early/red/', '/zh-TW/early/white/']) {
    await page.goto(path)

    const [first, ...others] = await page.evaluate(([themes, light, names]) => themes.map((theme) => {
      document.documentElement.dataset.theme = theme
      document.documentElement.classList.toggle('dark', !light.includes(theme))

      return [...document.querySelectorAll('[data-slot="restored"] *:not(.sr-only, .sr-only *)')].map((element) => {
        const style = getComputedStyle(element)

        return [element.tagName, ...names.map((name) => style.getPropertyValue(name))].join('｜')
      })
    }), [THEMES, LIGHT_THEMES, STYLES] as const)

    expect(first.length, path).toBeGreaterThan(50)
    for (const other of others) {
      expect(other.filter((style, i) => style !== first[i]).slice(0, 3), path).toEqual([])
    }
  }
})

test.describe('Chaser', () => {
  test('開場按任意鍵跳過，之後可以選重畫的版本再看一次', async ({ page }) => {
    await page.goto(CHASER)

    const intro = page.locator('.chaser-scan')

    await expect(intro).toBeVisible()
    // 網頁還在載入程式時按的鍵沒有人接，所以多按幾次
    await expect(async () => {
      await page.keyboard.press('Space')
      await expect(intro).toHaveCount(0, { timeout: 300 })
    }).toPass({ timeout: 5000 })

    const redrawn = page.getByRole('button', { name: '重畫' })

    await redrawn.click()
    await expect(redrawn).toHaveAttribute('aria-pressed', 'true')
    await expect(intro.locator('canvas')).toHaveAttribute('data-state', 'ready')
    await intro.click()
    await expect(intro).toHaveCount(0)
  })

  test('停用動態時沒有開場，直接看到檔案', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)
    await expect(page.locator('.chaser-scan')).toHaveCount(0)
    await expect(page.getByRole('button', { name: '重畫' })).toBeDisabled()
  })

  test('點頭像換成那個人的檔案', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)

    for (const { code, duty } of [AGENTS[2], AGENTS[0]]) {
      const button = page.getByRole('button', { name: `特務 ${code}`, exact: true })

      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('img', { name: `特務 ${code} 的畫像` }).filter({ visible: true })).toHaveCount(1)
      await expect(page.locator('dl').filter({ visible: true })).toContainText(duty['zh-TW'])
    }
  })

  test('特務過一會兒給密碼；按對了出現優惠券，五秒後自己銷毀', async ({ page }) => {
    await page.clock.install()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)

    const bubble = page.getByRole('button', { name: '輸入密碼' })
    const coupon = page.getByRole('dialog', { name: '優惠券序號' })

    await expect(bubble).toBeHidden()
    // 網頁還在載入程式時撥時鐘沒有用，所以多撥幾次
    await expect(async () => {
      await page.clock.runFor(5000)
      await expect(bubble).toBeVisible({ timeout: 300 })
    }).toPass({ timeout: 10_000 })

    // 前面多按幾個不相干的鍵也沒關係
    for (const key of ['x', 'ArrowUp', ...SECRET_CODE]) await page.keyboard.press(key)
    await expect(coupon).toContainText('5.00')
    await page.clock.runFor(1300 + 5000)
    await expect(coupon).toContainText('0.00')
    await expect(coupon.locator('[data-burnt]')).toHaveCount(1)
    await page.clock.runFor(600)
    await expect(coupon).toHaveCount(0)

    await bubble.click()
    await expect(coupon).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(coupon).toHaveCount(0)
  })

  test('對話視窗只認得打招呼', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)

    const messages = page.locator('.chaser-chat-body li')
    const input = page.getByRole('textbox', { name: '寫給 CHASER 的訊息' })

    await page.getByRole('button', { name: '對話視窗' }).click()
    for (const [text, answer] of [['有手錶嗎', '抱歉'], ['你好啊', '你好，歡迎來到CHASER']]) {
      await input.fill(text)
      await input.press('Enter')
      await expect(messages.last()).toContainText(answer)
    }
    await expect(messages).toHaveCount(5)
  })

  test('會員登入的欄位全部停用，按 Esc 或取消離開', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)

    const door = page.getByRole('dialog', { name: '會員登入' })

    await page.getByRole('button', { name: '會員', exact: true }).click()
    await expect(door.locator('canvas')).toHaveAttribute('data-state', 'ready')
    for (const field of await door.locator('input').all()) await expect(field).toBeDisabled()
    await expect(door.getByRole('button', { name: '登入' })).toBeDisabled()
    await door.getByRole('button', { name: '取消' }).click()
    await expect(door).toHaveCount(0)
  })

  test('購物車指到才展開', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(CHASER)

    const empty = page.getByText('購物車現在是空的唷！快去商城看看吧！')

    await expect(empty).toBeHidden()
    await page.getByRole('button', { name: '購物車' }).hover()
    await expect(empty).toBeVisible()
  })
})

test.describe('個人網站', () => {
  test('從選單走過每一頁，再回到博物館', async ({ page }) => {
    await page.goto(PERSONAL)

    const menu = page.getByRole('navigation', { name: 'WalkerGene 2018' })

    for (const name of ['Gallery', 'Travel', 'Login']) {
      const link = menu.getByRole('link', { name })

      await link.click()
      await expect(page).toHaveURL(`${PERSONAL}${name.toLowerCase()}/`)
      await expect(link).toHaveAttribute('aria-current', 'page')
    }

    await page.getByRole('contentinfo').getByRole('link', { name: '回到早期作品' }).click()
    await expect(page).toHaveURL('/zh-TW/early/')
  })

  test('輪播可以往前往後，頭尾相接', async ({ page }) => {
    await page.goto(PERSONAL)

    const slides = page.getByRole('region', { name: 'New work' })
    const alts = SLIDES.map((id) => PHOTOS[id].alt.en)

    // 滑鼠停在上面時不會自己換張
    await slides.hover()
    await slides.getByRole('button', { name: 'Previous photo' }).click()
    await expect(slides.getByRole('img')).toHaveAttribute('alt', alts.at(-1) ?? '')
    for (const alt of alts) {
      await slides.getByRole('button', { name: 'Next photo' }).click()
      await expect(slides.getByRole('img')).toHaveAttribute('alt', alt)
    }
  })

  test('捲到的照片才翻出來，停用動態時一開始就看得到', async ({ page }) => {
    const photo = page.getByRole('img', { name: PHOTOS['beached-boat'].alt.en })
    const card = page.locator('[data-fx]', { has: photo })

    await page.goto(PERSONAL)
    await expect(card).not.toHaveCSS('transform', 'none')
    await card.evaluate((element) => element.scrollIntoView())
    await expect(card).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/zh-TW/early/')
    await page.goto(PERSONAL)
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'off')
    await expect(card).toHaveCSS('transform', 'none')
  })

  test('登入表單整個停用', async ({ page }) => {
    await page.goto(`${PERSONAL}login/`)
    for (const control of await page.locator('form').locator('input, button').all()) await expect(control).toBeDisabled()
    await expect(page.getByText('這是展品，表單已經停用。')).toBeVisible()
  })

  test('說明裡列出每一張照片的出處', async ({ page }) => {
    await page.goto(PERSONAL)
    await page.getByRole('button', { name: '還原說明' }).click()

    const credits = page.getByRole('dialog').getByRole('link', { name: /./ }).and(page.locator('[href^="https://commons.wikimedia.org/wiki/File:"]'))

    await expect(credits).toHaveCount(SITE_PHOTOS.length)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test.describe('個人網站的手機版', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('三條線打開選單，放大鏡打開搜尋，一次只開一個', async ({ page }) => {
    await page.goto(PERSONAL)

    const menu = page.getByRole('button', { name: 'Menu' })
    const search = page.getByRole('button', { name: 'Search' })

    await menu.click()
    await expect(menu).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('link', { name: 'Travel' })).toBeInViewport()
    await search.click()
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('textbox', { name: 'Search' })).toBeFocused()
    expect(await overflow(page)).toBe(0)

    await menu.click()
    await page.getByRole('link', { name: 'Travel' }).click()
    await expect(page).toHaveURL(`${PERSONAL}travel/`)
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
  })
})
