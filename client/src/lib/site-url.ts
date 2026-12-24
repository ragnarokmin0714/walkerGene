/** 正式網址，部署時以環境變數 SITE_URL 指定；沒有設定就不輸出絕對網址 */
export const SITE_URL = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined
