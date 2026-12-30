'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { InkPhoto } from '@/effects/ink-photo'
import type { InkPhotoParams } from '@/effects/ink-photo/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'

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
