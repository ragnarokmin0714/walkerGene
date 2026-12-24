/**
 * media.mjs
 *
 * 把 media/ 裡的原圖轉成網頁用的尺寸與格式，輸出到 public/media/，
 * 並把尺寸記在 src/content/media.json，讓頁面預留正確的空間。
 *
 *   pnpm media                        轉換 media/ 底下新增或改過的圖片
 *   pnpm media --video a.gif=名稱 …   另外把動畫轉成 MP4（需要 ffmpeg）
 */
import { execFile } from 'node:child_process'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import sharp from 'sharp'

const CLIENT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = join(CLIENT, 'media')
const TARGET = join(CLIENT, 'public/media')
const MANIFEST = join(CLIENT, 'src/content/media.json')
const WIDTHS = [480, 960, 1600]
const run = promisify(execFile)

/** 不放大原圖：比原圖寬的尺寸改用原圖寬度，只留一份 */
const targetWidths = (width) => [...new Set(WIDTHS.map((target) => Math.min(target, width)))]

const modified = (file) => stat(file).then(({ mtimeMs }) => mtimeMs, () => 0)

/** 輸出檔比原圖新就不用重轉 */
async function convertTo({ image, source, file, encode }) {
  const target = join(TARGET, file)

  if (await modified(target) > await modified(source)) return

  await encode(image.clone()).toFile(target)
}

async function convertImage(file) {
  const id = parse(file).name
  const source = join(SOURCE, file)
  const image = sharp(source)
  const { width, height } = await image.metadata()
  const widths = targetWidths(width)

  await Promise.all(widths.flatMap((target) => {
    const job = { image: image.clone().resize({ width: target }), source }
    const name = `${id}-${target}`

    return [
      convertTo({ ...job, file: `${name}.avif`, encode: (copy) => copy.avif({ quality: 58, effort: 6 }) }),
      convertTo({ ...job, file: `${name}.webp`, encode: (copy) => copy.webp({ quality: 82 }) }),
    ]
  }))

  return [id, { width, height, widths }]
}

/** 影片的長寬必須是偶數，H.264 才能編碼 */
async function convertVideo(argument) {
  const [source, id] = argument.split('=')
  const video = join(TARGET, `${id}.mp4`)
  const poster = join(TARGET, `${id}.webp`)

  await run('ffmpeg', [
    '-y', '-v', 'error', '-i', source,
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos',
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '20',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', video,
  ])
  await run('ffmpeg', ['-y', '-v', 'error', '-i', video, '-frames:v', '1', poster])

  const { width, height } = await sharp(poster).metadata()

  return [id, { width, height, video: true }]
}

const videos = process.argv.includes('--video')
  ? process.argv.slice(process.argv.indexOf('--video') + 1)
  : []
const files = (await readdir(SOURCE)).filter((file) => /\.(png|jpe?g)$/.test(file))
const known = await readFile(MANIFEST, 'utf8').then(JSON.parse, () => ({}))

await mkdir(TARGET, { recursive: true })

const entries = await Promise.all([...files.map(convertImage), ...videos.map(convertVideo)])
const manifest = Object.fromEntries(
  Object.entries({ ...known, ...Object.fromEntries(entries) }).sort(([a], [b]) => a.localeCompare(b)),
)

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
console.info(`public/media 共 ${Object.keys(manifest).length} 件`)
