import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'

/**
 * 部署在子路徑（例如 GitHub Pages 的 /walkergene）時，以環境變數 BASE_PATH 指定。
 * 靜態輸出沒有伺服器，所以 redirects、headers、proxy 都不能用；
 * CSP 由 scripts/csp.mjs 在建置後寫進每個 HTML。
 */
const basePath = process.env.BASE_PATH ?? ''

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  reactStrictMode: true,
  // 規則寫在上一層的 CLAUDE.md，不需要 next dev 另外產生 AGENTS.md
  agentRules: false,
  experimental: { globalNotFound: true, agentUpgrade: false },
}

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig)
