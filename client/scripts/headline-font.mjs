/**
 * 產生中文標題用的字型子集：只收標題真的用到的字，檔案從幾 MB 縮到幾十 KB。
 *
 * 改了標題文字之後執行 `pnpm fonts`；單元測試會檢查有沒有漏字。
 * 字型是 Noto Serif TC（SIL Open Font License 1.1），從 Google Fonts 下載時就只要需要的字。
 * 送出去的只有排序過的單字，不含原本的句子。
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { headlineCharacters } from './headline-characters.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const FONT = path.join(ROOT, 'src/fonts/headline-tc.woff2')
const RECORD = path.join(ROOT, 'src/fonts/headline-tc.txt')
/** Google Fonts 依瀏覽器版本決定格式，報新版 Chrome 才會給 woff2 */
const AGENT = 'Mozilla/5.0 AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'

const characters = await headlineCharacters()
const recorded = await readFile(RECORD, 'utf8').catch(() => '')

if (recorded.trim() === characters && !process.argv.includes('--force')) {
  console.info('標題用字沒有變，不需要更新')
  process.exit()
}

const query = new URLSearchParams({ family: 'Noto Serif TC:wght@900', text: characters })
const css = await fetch(`https://fonts.googleapis.com/css2?${query}`, {
  headers: { 'user-agent': AGENT },
})

if (!css.ok) throw new Error(`Google Fonts 回應 ${css.status}`)

const source = (await css.text()).match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('woff2'\)/)

if (!source) throw new Error('回應裡沒有 woff2 字型')

const font = Buffer.from(await (await fetch(source[1])).arrayBuffer())

if (font.subarray(0, 4).toString() !== 'wOF2') throw new Error('下載到的不是 woff2 檔')

await writeFile(FONT, font)
await writeFile(RECORD, `${characters}\n`)
console.info(`收了 ${[...characters].length} 個字，字型檔 ${(font.length / 1024).toFixed(1)} KB`)
