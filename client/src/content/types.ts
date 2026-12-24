import type { Localized } from '../i18n/routing'

/** 館藏分類，也是作品廳的篩選條件 */
export type WorkKind = 'play' | 'make' | 'tool'

export interface WorkImage {
  /** public/media 底下的檔名（不含副檔名），尺寸記在 media.json */
  id: string
  alt: Localized
}

export interface Work {
  slug: string
  /** 專案名稱，兩種語言都一樣 */
  name: string
  kind: WorkKind
  /** 媒材：用什麼做成的 */
  medium: readonly string[]
  /** 一句話說明 */
  summary: Localized
  story: Localized<readonly string[]>
  /** 值得一看的細節 */
  details: Localized<readonly string[]>
  /** 掛在入口軌道球上的兩個短字 */
  notes: readonly [string, string]
  /** 第一張是掛在作品廳的代表圖 */
  images: readonly [WorkImage, ...WorkImage[]]
  /** 在展架上佔兩格 */
  wide: boolean
  /** 可以直接在瀏覽器裡使用的網址 */
  demo?: { url: string, note: Localized }
  source?: string
}
