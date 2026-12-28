import type { DraftPhoto } from '@/lib/draft-photo'

interface DraftImageProps {
  photo: DraftPhoto
  /** 外面的按鈕已經說過照片內容時，給空字串 */
  alt: string
  eager?: boolean
}

/** 墊在畫布下面的照片：和畫布用同一個檔案，只下載一次；畫布畫不出來時看到的就是它 */
export function DraftImage({ photo, alt, eager = false }: DraftImageProps) {
  return (
    <picture className="contents">
      <source srcSet={photo.src} type="image/avif" />
      <img alt={alt} decoding="async" loading={eager ? undefined : 'lazy'} src={photo.backup} />
    </picture>
  )
}
