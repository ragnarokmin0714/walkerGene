import path from 'node:path'
import { defineConfig } from '@playwright/test'

const PORT = 3105
const CI = Boolean(process.env.CI)
const DESKTOP = { width: 1280, height: 800 }
const OTHER_BROWSERS = ['firefox', 'webkit'] as const

/** 測試對象是 `pnpm build` 產生的 out/，和實際上線的檔案相同 */
export default defineConfig({
  testDir: './e2e',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // 沒有顯示卡時 WebGL 由 CPU 計算，同時開太多頁會互相拖慢
  workers: CI ? 2 : 4,
  reporter: CI ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }]] : 'line',
  use: { baseURL: `http://127.0.0.1:${PORT}`, locale: 'zh-TW', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/serve.mjs',
    cwd: path.resolve(import.meta.dirname, '..'),
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/zh-TW/`,
  },
  projects: [
    { name: 'desktop', use: { viewport: DESKTOP } },
    {
      name: 'phone',
      testMatch: /(pages|navigation|drafts)\.spec\.ts/,
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    // 要另外安裝瀏覽器，所以平常不跑：ALL_BROWSERS=1 pnpm test:e2e --project=firefox
    ...(process.env.ALL_BROWSERS ? OTHER_BROWSERS : []).map((name) => ({
      name, use: { browserName: name, viewport: DESKTOP },
    })),
  ],
})
