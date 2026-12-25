/**
 * 產生中文與日文的字型子集：只收真的會用到的字，檔案從幾 MB 縮到幾十 KB。
 *
 * 改了標題或 Chaser 頁的文字之後執行 `pnpm fonts`；單元測試會檢查有沒有漏字。
 * 字型是 Noto Serif TC 與 Noto Serif JP（SIL Open Font License 1.1），從 Google Fonts 下載時就只要需要的字。
 * 送出去的只有排序過的單字，不含原本的句子。
 * 檔名帶著內容的雜湊值，瀏覽器可以永久快取，換了內容就是新的網址。
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { FONT_LOCALES, FONT_SETS, fontCharacters } from './font-characters.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const FONTS = path.join(ROOT, 'public/fonts')
const RECORD = path.join(ROOT, 'src/content/font-subsets.json')
const SOURCES = { 'zh-TW': 'Noto Serif TC', ja: 'Noto Serif JP' }
/** Google Fonts 依瀏覽器版本決定格式，報新版 Chrome 才會給 woff2 */
const AGENT = 'Mozilla/5.0 AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'

/** 下載只含指定字的一種字重 */
async function download(source, weight, characters) {
  const query = new URLSearchParams({ family: `${source}:wght@${weight}`, text: characters })
  const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, { headers: { 'user-agent': AGENT } })

  if (!css.ok) throw new Error(`Google Fonts 回應 ${css.status}`)

  const url = (await css.text()).match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('woff2'\)/)

  if (!url) throw new Error('回應裡沒有 woff2 字型')

  const font = Buffer.from(await (await fetch(url[1])).arrayBuffer())

  if (font.subarray(0, 4).toString() !== 'wOF2') throw new Error('下載到的不是 woff2 檔')

  return font
}

/** 用字沒變就沿用舊檔 */
async function build(name, locale, known) {
  const characters = await fontCharacters(name, locale)

  if (known?.characters === characters && !process.argv.includes('--force')) return known

  const font = await download(SOURCES[locale], FONT_SETS[name].weight, characters)
  const hash = createHash('sha256').update(font).digest('hex').slice(0, 8)
  const file = `${name}-${locale}.${hash}.woff2`

  if (known && known.file !== file) await rm(path.join(FONTS, known.file), { force: true })

  await writeFile(path.join(FONTS, file), font)
  console.info(`${name}（${locale}）：${[...characters].length} 個字，${(font.length / 1024).toFixed(1)} KB`)

  return { file, characters }
}

const known = await readFile(RECORD, 'utf8').then(JSON.parse, () => ({}))
const record = {}

await mkdir(FONTS, { recursive: true })

for (const [name, { family, weight }] of Object.entries(FONT_SETS)) {
  const files = {}

  for (const locale of FONT_LOCALES) files[locale] = await build(name, locale, known[name]?.files[locale])

  record[name] = { family, weight, files }
}

await writeFile(RECORD, `${JSON.stringify(record, null, 2)}\n`)
console.info('字型子集已經是最新的')
