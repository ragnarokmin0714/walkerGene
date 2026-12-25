/**
 * 把特效元件和原始頁面逐格比對，確認拆成元件後畫面沒有走樣。
 *
 * 用法：node scripts/effects/compare.mjs [特效名稱…] [--refs 參考資料夾] [--save 輸出資料夾]
 *
 * 兩邊都換上假時鐘與固定亂數，所以第 N 格一定是同一個瞬間。
 * 原始頁面不在這個 repo 裡，因此這支工具只在本機使用，不進 CI。
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { stripTypeScriptTypes } from 'node:module'
import { homedir } from 'node:os'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { cases } from './cases/index.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
/** 單一色版差距在這個範圍內視為抗鋸齒誤差 */
const TOLERANCE = 6
const MAX_DIFFERENT = 0.0005
/** 同時比對幾個；全部一起開會把電腦塞滿，反而逾時 */
const PARALLEL = 5

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    refs: { type: 'string', default: path.join(homedir(), 'docs/refs') },
    save: { type: 'string' },
  },
})

/** 在頁面最前面執行：時間只在呼叫 __tick 時前進 */
function installFakeClock() {
  const start = 1766577600000
  const RealDate = Date
  let now = 0
  let queue = []
  let lastId = 0

  performance.now = () => now

  window.requestAnimationFrame = (callback) => {
    queue.push([++lastId, callback])

    return lastId
  }

  window.cancelAnimationFrame = (id) => {
    queue = queue.filter(([queued]) => queued !== id)
  }

  window.Date = class extends RealDate {
    constructor(...args) {
      if (args.length) super(...args)
      else super(start + now)
    }

    static now() {
      return start + now
    }
  }

  window.__tick = (count) => {
    for (let i = 0; i < count; i++) {
      const current = queue

      now += 1000 / 60
      queue = []
      for (const [, callback] of current) callback(now)
    }
  }
}

function patch(source, { name, patches }) {
  return patches.reduce((text, item) => {
    if (typeof item === 'function') return item(text)

    const [search, replacement] = item

    if (text.split(search).length !== 2) {
      throw new Error(`${name}: 原始頁面裡找不到唯一的「${search.slice(0, 60)}」`)
    }

    return text.replace(search, () => replacement)
  }, source)
}

const componentPage = ({ module, params, fonts }, fontFaces, { width, height }) => `<!doctype html>
<meta charset="utf-8">
<style>${fontFaces}
body { margin: 0; background: #000 } canvas { display: block; width: ${width}px; height: ${height}px }</style>
<canvas id="target"></canvas>
<script type="module">
import create from '${module}'
await Promise.all([...document.fonts].map((face) => face.load()))
const fonts = { mono: 'JBM,monospace', sans: 'INT,Inter,sans-serif', display: 'BRL,sans-serif', ...${JSON.stringify(fonts)} }
window.effect = create(document.querySelector('#target'), ${params}, { fonts, motion: true })
window.ready = true
</script>`

const pages = new Map()

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost')

  try {
    if (pages.has(url.pathname)) {
      response.setHeader('content-type', 'text/html; charset=utf-8')
      response.end(pages.get(url.pathname))

      return
    }

    const file = path.join(ROOT, url.pathname.endsWith('.ts') ? url.pathname : `${url.pathname}.ts`)

    if (!file.startsWith(path.join(ROOT, 'src/effects'))) throw new Error('not served')
    response.setHeader('content-type', 'text/javascript; charset=utf-8')
    response.end(stripTypeScriptTypes(await readFile(file, 'utf8')))
  } catch {
    response.statusCode = 404
    response.end()
  }
})

const grab = (page, selector, ticks) => page.evaluate(([target, count]) => {
  window.__tick(count)

  return document.querySelector(target).toDataURL('image/png')
}, [selector, ticks])

const decode = (dataUrl) =>
  sharp(Buffer.from(dataUrl.split(',')[1], 'base64')).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true })

async function difference(a, b) {
  const [left, right] = await Promise.all([decode(a), decode(b)])

  if (left.info.width !== right.info.width || left.info.height !== right.info.height) {
    return { ratio: 1, max: 255 }
  }

  let different = 0
  let max = 0

  for (let i = 0; i < left.data.length; i += 4) {
    let worst = 0

    for (let k = 0; k < 4; k++) {
      worst = Math.max(worst, Math.abs(left.data[i + k] - right.data[i + k]))
    }

    if (worst > TOLERANCE) different++
    max = Math.max(max, worst)
  }

  return { ratio: different / (left.data.length / 4), max }
}

async function compare({ context, base, effect, errors }) {
  const source = patch(await readFile(path.join(values.refs, effect.page), 'utf8'), effect)
  const fontFaces = (source.match(/@font-face\s*{[^}]*}/g) ?? []).join('\n')

  await context.addInitScript(installFakeClock)

  const open = async (url, isReady) => {
    const page = await context.newPage()

    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(base + url)
    // 預設用 requestAnimationFrame 反覆檢查，但它已經換成假時鐘，只會檢查一次
    await page.waitForFunction(isReady, null, { polling: 100 }).catch((cause) => {
      throw new Error(`${url} 一直沒有準備好`, { cause })
    })

    return page
  }

  pages.set(`/original/${effect.name}`, source)

  const original = await open(`/original/${effect.name}`, () => document.fonts.status === 'loaded')

  // 畫布第一次用到某個字型時才會去載入，那一格會先用別的字型頂替
  await original.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())).then(() => true))
  await original.waitForTimeout(300)

  // 有些頁面要到第一格才設定畫布尺寸，先看它寫在 data-w / data-h 的設計尺寸
  const size = await original.locator(`#${effect.canvas}`).evaluate((element) => ({
    width: Number(element.dataset.w) || element.clientWidth,
    height: Number(element.dataset.h) || element.clientHeight,
  }))

  pages.set(`/component/${effect.name}`, componentPage(effect, fontFaces, size))

  const component = await open(`/component/${effect.name}`, () => window.ready === true)
  const results = []
  let at = 0

  for (const frame of effect.frames) {
    const [a, b] = await Promise.all([
      grab(original, `#${effect.canvas}`, frame - at),
      grab(component, '#target', frame - at),
    ])
    const result = await difference(a, b)

    at = frame
    results.push({ frame, ...result })

    if (values.save) {
      await mkdir(values.save, { recursive: true })
      for (const [side, url] of [['original', a], ['component', b]]) {
        const file = path.join(values.save, `${effect.name}-${frame}-${side}.png`)

        await writeFile(file, Buffer.from(url.split(',')[1], 'base64'))
      }
    }
  }

  return { size: `${size.width}×${size.height}`, results }
}

/** 中途出錯就記在這一件上，其他特效照樣比完 */
async function examine(browser, base, effect) {
  const context = await browser.newContext({ viewport: effect.viewport })
  const errors = []

  try {
    return { effect, errors, ...await compare({ context, base, effect, errors }) }
  } catch (error) {
    return { effect, errors: [...errors, error.message], size: '', results: [] }
  } finally {
    await context.close()
  }
}

const selected = cases.filter(({ name }) => !positionals.length || positionals.includes(name))

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

const browser = await chromium.launch()
const base = `http://127.0.0.1:${server.address().port}`
let failed = false

try {
  const reports = []
  const queue = [...selected.entries()]

  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [i, effect] = next

      reports[i] = await examine(browser, base, effect)
    }
  }))

  for (const { effect, size, results, errors } of reports) {
    const bad = errors.length > 0 || results.some(({ ratio }) => ratio > MAX_DIFFERENT)

    failed ||= bad
    console.info(`${bad ? '✗' : '✓'} ${effect.name} ${size}`)
    for (const { frame, ratio, max } of results) {
      console.info(`    第 ${frame} 格：${(ratio * 100).toFixed(3)}% 像素不同，最大差距 ${max}`)
    }

    for (const message of errors) console.error(`    錯誤：${message}`)
  }
} finally {
  await browser.close()
  server.close()
}

process.exitCode = failed ? 1 : 0
