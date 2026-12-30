/**
 * 建置後替每個 HTML 寫入內容安全政策（CSP）。
 *
 * 靜態輸出沒有伺服器可以加 nonce，所以改用雜湊：每頁只允許它自己的行內 script。
 * 寫在 <meta> 裡，任何靜態主機都有效；<meta> 管不到的標頭另外寫進 out/_headers，
 * Cloudflare Pages 和 Netlify 會自動套用。
 */
import { createHash } from 'node:crypto'
import { glob, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../out')
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g
/** 可以內嵌試玩的作品網站 */
const DEMO_HOSTS = ['https://ragnarokmin0714.github.io']

const sha256 = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`

/** 原始頁面對照（public/refs）的字型直接寫在頁面裡 */
const EMBEDDED_FONT = 'url(data:font/'

const policy = (scriptHashes, fontSources) => [
  'default-src \'self\'',
  `script-src 'self' ${scriptHashes.join(' ')}`,
  // 特效與展架用 style 屬性設定尺寸和角度，屬性沒辦法用雜湊逐一列出
  'style-src \'self\' \'unsafe-inline\'',
  'img-src \'self\' data:',
  `font-src ${fontSources}`,
  'media-src \'self\'',
  'connect-src \'self\'',
  `frame-src ${DEMO_HOSTS.join(' ')}`,
  'object-src \'none\'',
  'base-uri \'none\'',
  'form-action \'self\'',
].join('; ')

const HEADERS = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`

let pages = 0

for await (const name of glob('**/*.html', { cwd: OUT })) {
  const file = path.join(OUT, name)
  const html = await readFile(file, 'utf8')

  if (html.includes('http-equiv="Content-Security-Policy"')) continue
  if (!html.includes('<head>')) throw new Error(`${name} 沒有 <head>，無法寫入 CSP`)

  const hashes = [...new Set([...html.matchAll(INLINE_SCRIPT)].map(([, code]) => sha256(code)))]
  const fonts = html.includes(EMBEDDED_FONT) ? '\'self\' data:' : '\'self\''
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(hashes, fonts)}">`

  await writeFile(file, html.replace('<head>', `<head>${meta}`))
  pages++
}

if (!pages) throw new Error('out/ 裡沒有需要處理的 HTML，請先執行 next build')

await writeFile(path.join(OUT, '_headers'), HEADERS)
console.info(`CSP：寫入 ${pages} 個頁面`)
