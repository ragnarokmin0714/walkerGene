'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { InkPhoto } from '@/effects/ink-photo'
import type { InkPhotoParams } from '@/effects/ink-photo/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { useWhiteVersion } from '@/lib/preferences'
import { DraftImage } from './DraftImage'

interface InkCardProps {
  photo: DraftPhoto
  /** 光照到之後浮出來的一句話 */
  story: string
  order: number
}

/** 日常的一張小照片：光照到了才有顏色；白紙的版本沒有光，改成輪流從墨裡暈開。按一下再暈一次 */
export function InkCard({ photo, story, order }: InkCardProps) {
  const t = useTranslations('drafts.white')
  const [hit, setHit] = useState<InkPhotoParams['hit']>()
  const delay = useWhiteVersion() === 'paper' ? 0.2 + order * 0.45 : undefined
  const params = useMemo(() => ({ pictures: [photo], hit, delay, seed: 11 + order * 5 }), [photo, hit, delay, order])

  return (
    <figure className="ink-card">
      <button aria-label={t('again', { alt: photo.alt })} className="paper-card ink-frame" type="button" onClick={(event) => setHit(clickPoint(event))}>
        <DraftImage alt="" photo={photo} />
        <span aria-hidden="true"><InkPhoto label="" params={params} /></span>
      </button>
      <figcaption>{story}</figcaption>
    </figure>
  )
}
