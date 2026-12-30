'use client'

import { useTranslations } from 'next-intl'
import { useRef } from 'react'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'
import { InkSheet, useInk } from './InkSheet'

interface InkGalleryProps {
  photos: readonly DraftPhoto[]
  thumbs: readonly DraftPhoto[]
  stories: readonly string[]
}

/** 藝廊：一疊褪成灰色的小照片，抽哪一張，大紙上就從墨裡暈開它 */
export function InkGallery({ photos, thumbs, stories }: InkGalleryProps) {
  const t = useTranslations('drafts.white')
  const box = useRef<HTMLElement>(null)
  const ink = useInk()

  const pick = (to: number) => {
    ink.setHit({ to })
    // 畫不出墨的瀏覽器沒有人回報，直接換
    if (box.current?.querySelector('.white-big canvas[data-state="failed"]')) ink.setIndex(to)
  }

  return (
    <section ref={box} aria-labelledby="gallery" className="white-work white-gallery">
      <h1 className="white-title" id="gallery" lang="en">Gallery</h1>
      <div className="ink-sheets">
        <ul>
          {thumbs.map((photo, i) => (
            <li key={photo.id}>
              <button
                aria-label={t('pick', { number: i + 1, total: photos.length, alt: photo.alt })}
                aria-pressed={i === ink.index}
                className="paper-card"
                type="button"
                onClick={() => pick(i)}
              >
                <DraftImage alt="" photo={photo} />
              </button>
            </li>
          ))}
        </ul>
        <p className="white-hint">{t('pickHint')}</p>
      </div>
      <InkSheet photos={photos} stories={stories} {...ink} />
    </section>
  )
}
