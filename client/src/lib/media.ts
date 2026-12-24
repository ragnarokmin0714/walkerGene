import manifest from '@/content/media.json'
import { asset } from './base-path'

/** scripts/media.mjs 轉檔時記下的尺寸 */
interface MediaEntry {
  width: number
  height: number
  /** 圖片有哪幾種寬度；影片沒有這一欄 */
  widths?: readonly number[]
  video?: boolean
}

const MEDIA: Readonly<Record<string, MediaEntry | undefined>> = manifest

/** 找不到就在建置時報錯，不要讓破圖上線 */
export function findMedia(id: string): MediaEntry {
  const entry = MEDIA[id]

  if (!entry) throw new Error(`media.json 沒有「${id}」，請先把原圖放進 media/ 並執行 pnpm media`)

  return entry
}

export const mediaUrl = (file: string): string => asset(`/media/${file}`)

/** 給 srcset 用的清單：每種寬度一個網址 */
export const sourceSet = (id: string, extension: 'avif' | 'webp'): string =>
  (findMedia(id).widths ?? [])
    .map((width) => `${mediaUrl(`${id}-${width}.${extension}`)} ${width}w`)
    .join(', ')
