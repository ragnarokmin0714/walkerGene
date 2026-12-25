/**
 * photos.mjs
 *
 * 從 Wikimedia Commons 下載還原舊站用的照片，裁成舊站的版位比例，輸出到 public/media/photos/，
 * 並把作者、授權和原圖的 SHA-1 記在 src/content/photos.json。
 *
 *   pnpm photos
 *
 * 只收 CC0 與公有領域。授權變了、原圖換過、或照片有使用限制，都會直接中止，要由人重新看過。
 * 原圖留在 media/photos/（不進版本庫），再執行一次時不會重新下載。
 */
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import sharp from 'sharp'
import { PHOTO_SHAPES, PHOTOS } from '../src/content/photos.ts'

const CLIENT = path.resolve(import.meta.dirname, '..')
const CACHE = path.join(CLIENT, 'media/photos')
const TARGET = path.join(CLIENT, 'public/media/photos')
const RECORD = path.join(CLIENT, 'src/content/photos.json')
const API = 'https://commons.wikimedia.org/w/api.php'
/** Commons 用的授權代碼：放棄著作權，或已經是公有領域 */
const FREE = new Map([['cc0', 'CC0 1.0'], ['pd', 'Public domain']])
/** Commons 只提供固定幾種寬度的縮圖，1920 夠所有版位使用 */
const DOWNLOAD_WIDTH = 1920
/** 兩次下載之間的間隔（毫秒），不要造成對方負擔；連線失敗時等久一點再試 */
const PAUSE = 1600
const RETRY_AFTER = [5000, 20_000]
const HEADERS = { 'user-agent': 'photo-pipeline/1.0' }
/** 把前面幾張縮小，拼成相簿裡「全部」那一格 */
const SHEET = { name: 'all', columns: 4, rows: 7, cell: { width: 140, height: 100 } }

const exists = (file) => access(file).then(() => true, () => false)

const plain = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

/** 網路瞬斷時再試兩次；伺服器明確拒絕時不重試 */
async function request(url, waits = RETRY_AFTER) {
  const [pause, ...later] = waits
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60_000) })
    .catch((error) => {
      if (!pause) throw error

      return undefined
    })

  if (!response) {
    await wait(pause)

    return request(url, later)
  }

  if (!response.ok) throw new Error(`${new URL(url).host} 回應 ${response.status}，請稍後再試`)

  return response
}

/** 一次問完所有照片的授權、作者與下載網址 */
async function lookUp(files) {
  const query = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    titles: files.map((file) => `File:${file}`).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|sha1|extmetadata',
    iiextmetadatafilter: 'License|Artist|Restrictions',
    iiurlwidth: String(DOWNLOAD_WIDTH),
  })
  const { query: { pages } } = await (await request(`${API}?${query}`)).json()

  return new Map(pages.map(({ title, imageinfo }) => [title.replace(/^File:/, ''), imageinfo?.[0]]))
}

/** 授權與原圖都沒有問題才放行 */
function inspect(id, info, known) {
  if (!info) throw new Error(`Commons 上找不到「${id}」的檔案`)

  const { License: license, Artist: artist, Restrictions: restrictions } = info.extmetadata
  const name = FREE.get(license?.value)

  if (!name) throw new Error(`「${id}」的授權是 ${license?.value}，不是 CC0 或公有領域`)
  if (plain(restrictions?.value)) throw new Error(`「${id}」有使用限制：${plain(restrictions.value)}`)
  if (known && known.sha1 !== info.sha1) throw new Error(`「${id}」的原圖換過了，確認內容後刪掉 photos.json 的紀錄再執行`)

  return {
    author: plain(artist?.value).replace(/^.*\((\w+)\)$/, '$1'),
    license: name,
    page: info.descriptionurl,
    sha1: info.sha1,
  }
}

async function download(id, info) {
  const file = path.join(CACHE, `${id}.jpg`)

  if (await exists(file)) return file

  await wait(PAUSE)
  await writeFile(file, Buffer.from(await (await request(info.thumburl)).arrayBuffer()))

  return file
}

/** 以 focus 為中心，裁出符合比例的最大範圍 */
function cropBox({ width, height }, ratio, [x, y] = [0.5, 0.5]) {
  const box = width / height > ratio
    ? { width: Math.round(height * ratio), height }
    : { width, height: Math.round(width / ratio) }
  const keep = (center, size, total) => Math.round(Math.min(Math.max(center * total - size / 2, 0), total - size))

  return { ...box, left: keep(x, box.width, width), top: keep(y, box.height, height) }
}

/** 把裁好的照片裡某一塊糊掉，例如看得清楚的車牌 */
async function hide(cropped, [x, y, width, height]) {
  const total = await sharp(cropped).metadata()
  const left = Math.round(x * total.width)
  const top = Math.round(y * total.height)
  const box = { left, top, width: Math.round(width * total.width), height: Math.round(height * total.height) }
  const patch = await sharp(cropped).extract(box).blur(box.height / 3).toBuffer()

  return sharp(cropped).composite([{ input: patch, left, top }]).toBuffer()
}

/** 裁切方式沒變、檔案也都在，就不用重轉 */
async function convert(id, file, known) {
  const { shape, focus = [0.5, 0.5], hidden } = PHOTOS[id]
  const { ratio, widths } = PHOTO_SHAPES[shape]
  const crop = `${shape}@${focus}${hidden ? `-${hidden}` : ''}`
  const image = sharp(file)
  const box = cropBox(await image.metadata(), ratio, focus)
  const width = widths.at(-1)
  const size = { width, height: Math.round(width * box.height / box.width), widths, crop }
  const name = (target) => path.join(TARGET, `${id}-${target}`)
  // 看不懂 AVIF 的瀏覽器很少，WebP 只留最小的一種
  const files = [...widths.map((target) => `${name(target)}.avif`), `${name(widths[0])}.webp`]

  if (known?.crop === crop && (await Promise.all(files.map(exists))).every(Boolean)) return size

  const whole = await image.extract(box).png().toBuffer()
  const cropped = hidden ? await hide(whole, hidden) : whole
  const resized = (target) => sharp(cropped).resize({ width: target })

  await Promise.all([
    ...widths.map((target) => resized(target).avif({ quality: 52, effort: 5 }).toFile(`${name(target)}.avif`)),
    resized(widths[0]).webp({ quality: 74 }).toFile(`${name(widths[0])}.webp`),
  ])

  return size
}

async function contactSheet(ids) {
  const { name, columns, rows, cell } = SHEET
  const size = { width: columns * cell.width, height: rows * cell.height }
  const tiles = await Promise.all(ids.slice(0, columns * rows).map(async (id, i) => ({
    input: await sharp(path.join(TARGET, `${id}-${PHOTO_SHAPES[PHOTOS[id].shape].widths[0]}.avif`)).resize(cell).toBuffer(),
    left: i % columns * cell.width,
    top: Math.floor(i / columns) * cell.height,
  })))
  const sheet = await sharp({ create: { ...size, channels: 3, background: '#000' } }).composite(tiles).png().toBuffer()
  const file = path.join(TARGET, `${name}-${size.width}`)

  await Promise.all([
    sharp(sheet).avif({ quality: 52, effort: 5 }).toFile(`${file}.avif`),
    sharp(sheet).webp({ quality: 74 }).toFile(`${file}.webp`),
  ])

  return { [name]: { ...size, widths: [size.width] } }
}

const known = await readFile(RECORD, 'utf8').then(JSON.parse, () => ({}))
const ids = Object.keys(PHOTOS)
const found = await lookUp(ids.map((id) => PHOTOS[id].file))
const record = { ...known }
const save = (extra = {}) => {
  const photos = ids.filter((id) => record[id]).map((id) => [id, record[id]])

  return writeFile(RECORD, `${JSON.stringify({ ...Object.fromEntries(photos), ...extra }, null, 2)}\n`)
}

await mkdir(CACHE, { recursive: true })
await mkdir(TARGET, { recursive: true })

for (const id of ids) {
  const info = found.get(PHOTOS[id].file)
  const credit = inspect(id, info, known[id])

  record[id] = { ...await convert(id, await download(id, info), known[id]), ...credit }
  // 每張都存檔，中途斷線時下次從這裡繼續
  await save()
  console.info(`${id}：${credit.author}，${credit.license}`)
}

await save(await contactSheet(ids))
