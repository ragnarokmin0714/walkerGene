import { getLocale } from 'next-intl/server'
import { LoopVideo } from '@/components/media/LoopVideo'
import { Picture } from '@/components/media/Picture'
import type { WorkImage } from '@/content/types'
import { findMedia } from '@/lib/media'

/** 作品頁的圖片與短片；說明寫在圖下方，看得到圖的人也讀得到 */
export async function WorkImages({ images, eager }: { images: readonly WorkImage[], eager?: boolean }) {
  const locale = await getLocale()

  return images.map(({ id, alt }) => {
    const { video, width } = findMedia(id)

    return (
      <figure key={id} className="grid gap-3">
        <div className="justify-self-start border-[0.6rem] border-frame bg-vitrine shadow-frame" data-slot="picture">
          {video
            ? <LoopVideo alt={alt[locale]} className="h-auto w-full" id={id} />
            : (
              <Picture
                alt={alt[locale]}
                className="h-auto w-full"
                eager={eager}
                id={id}
                sizes={`(min-width: 64rem) min(55rem, ${width}px), 92vw`}
              />
            )}
        </div>
        <figcaption aria-hidden="true" className="max-w-[44rem] text-sm text-muted-foreground">
          {alt[locale]}
        </figcaption>
      </figure>
    )
  })
}
