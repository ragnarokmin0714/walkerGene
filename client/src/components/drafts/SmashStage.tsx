'use client'

import { Hammer } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { SmashGlass } from '@/effects/smash-glass'
import type { SmashGlassParams } from '@/effects/smash-glass/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { CutLetters } from './CutLetters'
import { DraftImage } from './DraftImage'

/** 照片在畫布上的位置；四周留給飛出去的碎片。要和 red.css 的 .smash-canvas 一致 */
const FRAME = [0.1 / 1.2, 0.1 / 1.8, 1 / 1.2, 1 / 1.8] as const

/** 最新作品：左邊是標題和槌子，右邊是一片一片敲得碎的照片 */
export function SmashStage({ photos }: { photos: readonly DraftPhoto[] }) {
  const t = useTranslations('drafts.red')
  const [hit, setHit] = useState<SmashGlassParams['hit']>()
  const [index, setIndex] = useState(0)
  const onReveal = useCallback((next: number) => setIndex(next), [])
  const params = useMemo(() => ({ pictures: photos, frame: FRAME, hit, onReveal }), [photos, hit, onReveal])
  const { alt } = photos[index]

  return (
    <section aria-label="New work" className="red-work">
      <div className="red-shard red-work-title" data-lock="NEW WORK"><CutLetters>NEW WORK</CutLetters></div>
      <button className="red-shard red-hammer" data-lock="SMASH" type="button" onClick={() => setHit({})}>
        <span>
          <Hammer aria-hidden="true" />
          <strong>{t('smash')}</strong>
          <small>{t('smashHint')}</small>
        </span>
      </button>
      <div className="red-shard red-window">
        <div className="smash-photo">
          <button
            aria-label={t('photo', { number: index + 1, total: photos.length, alt })}
            data-lock={`PHOTO ${index + 1}/${photos.length}`}
            type="button"
            onClick={(event) => setHit(clickPoint(event))}
          >
            {/* 畫布還沒準備好，或瀏覽器畫不出來時看到的照片 */}
            <DraftImage alt="" photo={photos[index]} eager />
          </button>
        </div>
      </div>
      {/* 碎片會掉到白框外面，所以畫布另外疊一層，排法和上面那一片相同 */}
      <div aria-hidden="true" className="red-window smash-canvas">
        <div className="smash-photo"><div><SmashGlass label="" params={params} /></div></div>
      </div>
      <p aria-live="polite" className="red-caption">{alt}</p>
    </section>
  )
}
