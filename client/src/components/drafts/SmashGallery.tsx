'use client'

import { useTranslations } from 'next-intl'
import type { DraftPhoto } from '@/lib/draft-photo'
import { CutLetters } from './CutLetters'
import { DraftImage } from './DraftImage'
import { SmashWindow, useSmash } from './SmashWindow'

/** 藝廊：左邊一面歪歪掛著的小圖，挑哪一張，右邊就敲碎現在這一張、露出它 */
export function SmashGallery({ photos, thumbs }: { photos: readonly DraftPhoto[], thumbs: readonly DraftPhoto[] }) {
  const t = useTranslations('drafts.red')
  const smash = useSmash()

  return (
    <section aria-label="Gallery" className="red-work red-gallery">
      <div className="red-shard red-work-title" data-lock="GALLERY"><CutLetters as="h1">GALLERY</CutLetters></div>
      <div className="smash-wall">
        <p>{t('pickHint')}</p>
        <ul>
          {thumbs.map((photo, i) => (
            <li key={photo.id}>
              <button
                aria-label={t('pick', { number: i + 1, total: photos.length, alt: photo.alt })}
                aria-pressed={i === smash.index}
                className="red-shard"
                data-lock={`NO.${i + 1}`}
                type="button"
                onClick={() => smash.setHit({ to: i })}
              >
                <span><DraftImage alt="" photo={photo} /></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <SmashWindow photos={photos} {...smash} />
    </section>
  )
}
