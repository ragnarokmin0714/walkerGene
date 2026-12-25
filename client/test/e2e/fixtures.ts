import { test as base, expect, type Page } from '@playwright/test'

export { expect }

export const LOCALES = ['zh-TW', 'en', 'ja'] as const

/** 換頁時中斷的字型下載，Firefox 也會記成錯誤；這是 NS_BINDING_ABORTED 的代碼 */
const ABORTED = 'status=2152398850'

interface Watched {
  /** 主控台錯誤、例外與 CSP 違規；測試結束時必須是空的 */
  problems: string[]
  /** 連到別的網站的請求；測試結束時必須是空的，除非測試自己先清掉 */
  outside: string[]
}

export const test = base.extend<{ watched: Watched }>({
  watched: [async ({ page, baseURL }, use) => {
    const watched: Watched = { problems: [], outside: [] }

    page.on('console', (message) => {
      if (message.type() === 'error' && !message.text().includes(ABORTED)) watched.problems.push(message.text())
    })
    page.on('pageerror', (error) => watched.problems.push(error.message))
    page.on('request', (request) => {
      const url = request.url()

      if (/^https?:/.test(url) && !url.startsWith(baseURL ?? '')) watched.outside.push(url)
    })
    await use(watched)
    expect(watched.problems).toEqual([])
    expect(watched.outside).toEqual([])
  }, { auto: true }],
})

/** 在頁面載入前安裝：數動畫迴圈跑了幾格 */
export const countFrames = (page: Page) => page.addInitScript(() => {
  const request = window.requestAnimationFrame.bind(window)

  Object.assign(window, { frameCount: 0 })
  window.requestAnimationFrame = (callback) => {
    Object.assign(window, { frameCount: Reflect.get(window, 'frameCount') + 1 })

    return request(callback)
  }
})

/** 接下來半秒內要求了幾格動畫 */
export const framesIn = (page: Page, milliseconds = 500): Promise<number> =>
  page.evaluate(async (wait) => {
    const before: number = Reflect.get(window, 'frameCount')

    await new Promise((resolve) => {
      setTimeout(resolve, wait)
    })

    return Reflect.get(window, 'frameCount') - before
  }, milliseconds)

/** 網頁內容比畫面寬多少像素 */
export const overflow = (page: Page): Promise<number> => page.evaluate(() =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth)
