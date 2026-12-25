import { Picture } from '@/components/media/Picture'
import { PHOTOS, type PhotoId } from '@/content/photos'
import { findPhoto } from '@/lib/media'
import { cn } from '@/lib/utils'
import { Avatar, Heart, SmallCart } from './icons'
import type { Fx } from './Reveal'

interface PhotoCardProps {
  id: PhotoId
  sizes: string
  fx?: Fx
  className?: string
  style?: React.CSSProperties
}

/** 一張照片：滑過時照片放大、作者列從下面升上來；手機上作者在上面，購物車和愛心在下面 */
export function PhotoCard({ id, sizes, fx, className, style }: PhotoCardProps) {
  const { author, page } = findPhoto(id)

  return (
    <figure className={cn('wg-photo', className)} data-fx={fx} style={style}>
      <Picture alt={PHOTOS[id].alt.en} className="wg-photo-image h-auto w-full" id={`photos/${id}`} sizes={sizes} />
      <figcaption className="wg-author">
        <Avatar className="wg-avatar" />
        <a href={page} rel="noreferrer">{author}</a>
        <SmallCart className="wg-act" />
        <Heart className="wg-act" />
      </figcaption>
      <span aria-hidden="true" className="wg-photo-tools"><SmallCart /><Heart /></span>
    </figure>
  )
}
