/**
 * 把 src/refs/ 裡的頁面各打包成一個獨立的 HTML，放到 public/refs/webN/。
 *
 * 用法：pnpm refs [web12 …]
 *
 * 這幾頁照影片的版面排，圖用館內同一套特效引擎；程式、樣式、字型全部寫在同一個檔案裡，
 * 不連任何外部網址，抓下來直接打開也能看。web1 到 web11 是更早做好的單檔頁面，不經過這裡。
 */
import { copyFile, glob, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { build } from 'vite'

const ROOT = path.resolve(import.meta.dirname, '..')
const PAGES = path.join(ROOT, 'src/refs')
const OUT = path.join(ROOT, 'public/refs')

/** 字型寫在頁面裡，授權也要跟著走；只列出這一頁真的用到的 */
const FONTS = ['Inter', 'JetBrains Mono', 'Instrument Serif']
const licenceFor = (html) =>
  `\n<!-- Fonts: ${FONTS.filter((name) => html.includes(name)).join(', ')}, SIL Open Font License 1.1, https://openfontlicense.org -->`

const escapeScript = (code) => code.replaceAll('</script', '<\\/script')

/** 把打包出來的 JS 與 CSS 寫回 HTML 裡 */
function inline({ output }) {
  const page = output.find(({ fileName }) => fileName.endsWith('.html'))
  const textOf = (name) => {
    const file = output.find(({ fileName }) => fileName === name.replace(/^\.?\//, ''))

    if (!file) throw new Error(`打包結果裡沒有 ${name}`)

    return file.type === 'chunk' ? file.code : String(file.source)
  }
  // 程式要等內容都讀完才執行；type="module" 本來就會等，放在 <head> 也沒關係
  const html = page.source
    .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_tag, name) => `<style>${textOf(name)}</style>`)
    .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_tag, name) => `<script type="module">${escapeScript(textOf(name))}</script>`)

  if (!html.includes('<head>')) throw new Error('頁面沒有 <head>')
  if (/(?:src|href)="\.?\/assets/.test(html)) throw new Error('還有檔案沒有寫進 HTML')

  return html.replace('<head>', `<head>${licenceFor(html)}`)
}

async function bundle(name) {
  const result = await build({
    root: path.join(PAGES, name),
    base: './',
    configFile: false,
    logLevel: 'warn',
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
    build: { write: false, assetsInlineLimit: Number.MAX_SAFE_INTEGER, modulePreload: false, chunkSizeWarningLimit: 2000 },
  })
  const html = inline(result)

  await mkdir(path.join(OUT, name), { recursive: true })
  await writeFile(path.join(OUT, name, 'index.html'), html)
  console.info(`${name}：${(html.length / 1024).toFixed(0)} KB`)
}

const wanted = process.argv.slice(2)

await mkdir(OUT, { recursive: true })
await copyFile(path.join(PAGES, 'index.html'), path.join(OUT, 'index.html'))

for await (const file of glob('web*/index.html', { cwd: PAGES })) {
  const name = path.dirname(file)

  if (!wanted.length || wanted.includes(name)) await bundle(name)
}
