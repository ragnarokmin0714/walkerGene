import { findMedia, mediaUrl, sourceSet } from '@/lib/media'
import { cn } from '@/lib/utils'

interface PictureProps {
  /** media.json 裡的名稱 */
  id: string
  alt: string
  /** 版面上的顯示寬度，瀏覽器依此挑選檔案 */
  sizes: string
  className?: string
  /** 首屏的大圖不要延遲載入 */
  eager?: boolean
}

/** 靜態輸出沒有圖片最佳化伺服器，改用事先轉好的 AVIF 與 WebP */
export function Picture({ id, alt, sizes, className, eager = false }: PictureProps) {
  const { width, height, widths = [] } = findMedia(id)

  return (
    <picture className="contents">
      <source sizes={sizes} srcSet={sourceSet(id, 'avif')} type="image/avif" />
      <img
        alt={alt}
        className={cn('block', className)}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        height={height}
        loading={eager ? undefined : 'lazy'}
        sizes={sizes}
        src={mediaUrl(`${id}-${widths[0]}.webp`)}
        srcSet={sourceSet(id, 'webp')}
        width={width}
      />
    </picture>
  )
}
