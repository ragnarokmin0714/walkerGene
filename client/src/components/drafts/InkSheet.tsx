'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { InkPhoto } from '@/effects/ink-photo'
import type { InkPhotoParams } from '@/effects/ink-photo/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { useWhiteVersion } from '@/lib/preferences'
import { DraftImage } from './DraftImage'

/** 墨從哪裡暈、現在是第幾張；換的可以是大圖自己，也可以是旁邊的小圖 */
export function useInk() {
  const [hit, setHit] = useState<InkPhotoParams['hit']>()
  const [index, setIndex] = useState(0)

  return { hit, setHit, index, setIndex }
}

interface InkSheetProps extends ReturnType<typeof useInk> {
  photos: readonly DraftPhoto[]
  /** 每一張的一句話 */
  stories: readonly string[]
  /** 沒有人點的時候，每隔幾秒自己換一張 */
  every?: number
}

/** 一張抽出來一半的大紙：點哪裡，下一張就從哪裡暈開 */
export function InkSheet({ photos, stories, hit, setHit, index, setIndex, every }: InkSheetProps) {
  const t = useTranslations('drafts.white')
  const delay = useWhiteVersion() === 'paper' ? 0.3 : undefined
  const params = useMemo(() => ({ pictures: photos, hit, onReveal: setIndex, every, delay }), [photos, hit, setIndex, every, delay])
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
        <span aria-live="polite"><b>{stories[index]}</b> <small>{alt}</small></span>
        <span aria-hidden="true">{index + 1}/{photos.length}</span>
      </p>
      <p className="white-hint">{t('next')}</p>
    </div>
  )
}
