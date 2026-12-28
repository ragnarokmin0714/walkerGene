import { PHOTOS, type PhotoId } from '@/content/photos'
import type { PictureSource } from '@/effects/core/picture'
import type { Locale } from '@/i18n/routing'
import { findPhoto, mediaUrl } from './media'

/** 交給瀏覽器端元件的一張照片：畫布用的檔案、說明和版位 */
export interface DraftPhoto extends PictureSource {
  id: PhotoId
  alt: string
}

/** 畫布不會自己挑寬度，所以在建置時就選好；width 是最想要的寬度 */
export function draftPhoto(id: PhotoId, locale: Locale, width: number): DraftPhoto {
  const { widths } = findPhoto(id)
  const best = widths.find((option) => option >= width) ?? widths[widths.length - 1]

  return {
    id,
    alt: PHOTOS[id].alt[locale],
    src: mediaUrl(`photos/${id}-${best}.avif`),
    backup: mediaUrl(`photos/${id}-${widths[0]}.webp`),
  }
}
