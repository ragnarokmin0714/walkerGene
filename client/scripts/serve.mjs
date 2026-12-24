/** 用最接近靜態主機的方式預覽 out/：只讀檔、找不到就回 404.html */
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '../out')
const PORT = Number(process.env.PORT ?? 3001)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

/** 把網址換成 out/ 裡的檔案；跳出資料夾或不存在時回傳 null */
async function resolveFile(url) {
  const { pathname } = new URL(url, 'http://localhost')
  const file = path.normalize(path.join(OUT, decodeURIComponent(pathname)))

  if (file !== OUT && !file.startsWith(OUT + path.sep)) return null

  const info = await stat(file).catch(() => null)

  if (info?.isFile()) return file
  if (!info?.isDirectory() || !pathname.endsWith('/')) return null

  const index = path.join(file, 'index.html')

  return await stat(index).then(() => index, () => null)
}

createServer(async (request, response) => {
  const file = await resolveFile(request.url ?? '/').catch(() => null)
  const served = file ?? path.join(OUT, '404.html')

  response.writeHead(file ? 200 : 404, {
    'content-type': TYPES[path.extname(served)] ?? 'application/octet-stream',
    'x-content-type-options': 'nosniff',
    'cache-control': 'no-store',
  })
  createReadStream(served).on('error', () => response.end()).pipe(response)
}).listen(PORT, '127.0.0.1', () => {
  console.info(`http://127.0.0.1:${PORT}/`)
})
