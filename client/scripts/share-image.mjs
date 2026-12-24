/** 拍一張入口畫面當分享預覽圖（public/share.jpg）。入口改版後，先 pnpm build 再執行 pnpm share */
import { spawn } from 'node:child_process'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium } from '@playwright/test'

const ROOT = path.resolve(import.meta.dirname, '..')
const PORT = 3106
const server = spawn(process.execPath, [path.join(ROOT, 'scripts/serve.mjs')], {
  env: { ...process.env, PORT: String(PORT) },
})
const browser = await chromium.launch()

try {
  await new Promise((resolve) => {
    server.stdout.once('data', resolve)
  })

  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })

  await page.goto(`http://127.0.0.1:${PORT}/zh-TW/`)
  // 預覽圖只留標題和球；選單與清單縮小後看不清楚
  await page.addStyleTag({
    content: 'header, main section, figcaption { display: none !important } main > div:first-child { min-height: 100svh }',
  })
  await page.locator('canvas[data-state=ready]').first().waitFor()
  // 等球淡入，連線也長出來
  await wait(4000)
  await page.screenshot({ path: path.join(ROOT, 'public/share.jpg'), quality: 82 })
  console.info('public/share.jpg 已更新')
} finally {
  await browser.close()
  server.kill()
}
