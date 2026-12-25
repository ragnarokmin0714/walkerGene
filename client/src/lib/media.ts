import manifest from '@/content/media.json'
import type { PhotoId } from '@/content/photos'
import photos from '@/content/photos.json'
import { asset } from './base-path'

/** scripts/media.mjs 轉檔時記下的尺寸 */
interface MediaEntry {
  width: number
  height: number
  /** 圖片有哪幾種寬度；影片沒有這一欄 */
  widths?: readonly number[]
  video?: boolean
}

/** scripts/photos.mjs 記下的尺寸與出處 */
interface PhotoEntry extends MediaEntry {
  widths: readonly number[]
  author: string
  license: string
  /** Wikimedia Commons 上的說明頁 */
  page: string
}

const MEDIA: Readonly<Record<string, MediaEntry | undefined>> = manifest
const CREDITS: Readonly<Record<PhotoId, PhotoEntry>> = photos
/** 照片的 id 帶著資料夾名稱，和自己的截圖分開 */
const PHOTO_FOLDER = 'photos/'

export const findPhoto = (id: PhotoId): PhotoEntry => CREDITS[id]

/** 找不到就在建置時報錯，不要讓破圖上線 */
export function findMedia(id: string): MediaEntry {
  const entry = id.startsWith(PHOTO_FOLDER)
    ? (CREDITS as Readonly<Record<string, MediaEntry | undefined>>)[id.slice(PHOTO_FOLDER.length)]
    : MEDIA[id]

  if (!entry) throw new Error(`找不到「${id}」，請先把原圖放進 media/ 並執行 pnpm media 或 pnpm photos`)

  return entry
}

export const mediaUrl = (file: string): string => asset(`/media/${file}`)

/** 給 srcset 用的清單：每種寬度一個網址 */
export const sourceSet = (id: string, extension: 'avif' | 'webp'): string => {
  const widths = findMedia(id).widths ?? []
  // 看不懂 AVIF 的瀏覽器很少，照片的 WebP 只有最小的一種
  const available = extension === 'webp' && id.startsWith(PHOTO_FOLDER) ? widths.slice(0, 1) : widths

  return available
    .map((width) => `${mediaUrl(`${id}-${width}.${extension}`)} ${width}w`)
    .join(', ')
}
