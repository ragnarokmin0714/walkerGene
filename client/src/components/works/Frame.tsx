import { Picture } from '@/components/media/Picture'
import { findMedia } from '@/lib/media'
import { cn } from '@/lib/utils'

export interface FrameProps {
  image: { id: string, alt: string }
  /** 掛在展架上時轉向哪一側 */
  turn: 'left' | 'right'
  sizes: string
  eager?: boolean
}

/** 接近正方形的圖是小面板，整張放進去；其他的截圖裁滿畫框 */
const isPanel = (id: string): boolean => {
  const { width, height } = findMedia(id)

  return width / height < 1.2
}

/** 舊網站的白框照片：平常側著身，指到時轉正 */
export function Frame({ image, turn, sizes, eager }: FrameProps) {
  const panel = isPanel(image.id)

  return (
    <div className="w-full perspective-[1100px]">
      <div
        className={cn(
          'h-[clamp(11rem,21vw,19rem)] overflow-hidden border-[0.6rem] border-frame bg-vitrine shadow-frame transition-transform duration-500 ease-out',
          'group-focus-within:rotate-y-0 group-hover:rotate-y-0',
          turn === 'left' ? 'origin-left rotate-y-[24deg]' : 'origin-right -rotate-y-[24deg]',
          panel && 'bg-[color-mix(in_oklab,var(--hall)_35%,var(--vitrine))] p-3',
        )}
        data-slot="frame"
      >
        <Picture
          alt={image.alt}
          className={cn('size-full', panel ? 'object-contain' : 'object-cover object-left-top')}
          eager={eager}
          id={image.id}
          sizes={sizes}
        />
      </div>
    </div>
  )
}
