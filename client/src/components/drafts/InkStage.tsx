'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { InkPhoto } from '@/effects/ink-photo'
import type { InkPhotoParams } from '@/effects/ink-photo/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'

/** 最新作品的大圖：點哪裡，下一張就從哪裡暈開 */
export function InkStage({ photos }: { photos: readonly DraftPhoto[] }) {
  const t = useTranslations('drafts.white')
  const [hit, setHit] = useState<InkPhotoParams['hit']>()
  const [index, setIndex] = useState(0)
  const onReveal = useCallback((next: number) => setIndex(next), [])
  const params = useMemo(() => ({ pictures: photos, hit, onReveal, every: 9, delay: 0.3 }), [photos, hit, onReveal])
  const { alt } = photos[index]

  const turn = (event: React.MouseEvent) => {
    setHit(clickPoint(event))
    // 瀏覽器畫不出墨，沒有人會回報換到第幾張，就直接換掉下面的照片
    if (event.currentTarget.querySelector('canvas[data-state="failed"]')) setIndex((index + 1) % photos.length)
  }

  return (
    <div className="paper-card white-big">
      <button
        aria-label={t('reveal', { number: index + 1, total: photos.length, alt })}
        className="ink-frame"
        type="button"
        onClick={turn}
      >
        {/* 瀏覽器畫不出墨的時候看到的照片 */}
        <DraftImage alt="" photo={photos[index]} eager />
        <span aria-hidden="true"><InkPhoto label="" params={params} /></span>
      </button>
      <p className="white-caption">
        <span aria-live="polite">{alt}</span>
        <span aria-hidden="true">{index + 1}/{photos.length}</span>
      </p>
      <p className="white-hint">{t('next')}</p>
    </div>
  )
}

/** 日常的一張小照片：輪到它時從墨裡暈開，按一下再暈一次 */
export function InkCard({ photo, order }: { photo: DraftPhoto, order: number }) {
  const t = useTranslations('drafts.white')
  const [hit, setHit] = useState<InkPhotoParams['hit']>()
  const params = useMemo(() => ({ pictures: [photo], hit, delay: 0.2 + order * 0.45, seed: 11 + order * 5 }), [photo, hit, order])

  return (
    <button aria-label={t('again', { alt: photo.alt })} className="paper-card ink-frame" type="button" onClick={(event) => setHit(clickPoint(event))}>
      <DraftImage alt="" photo={photo} />
      <span aria-hidden="true"><InkPhoto label="" params={params} /></span>
    </button>
  )
}
