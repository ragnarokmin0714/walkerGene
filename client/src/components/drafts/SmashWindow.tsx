'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { SmashGlass } from '@/effects/smash-glass'
import type { SmashGlassParams } from '@/effects/smash-glass/types'
import { clickPoint } from '@/lib/click-point'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'

/** 照片在畫布上的位置；四周留給飛出去的碎片。要和 red.css 的 .smash-canvas 一致 */
const FRAME = [0.1 / 1.2, 0.1 / 1.8, 1 / 1.2, 1 / 1.8] as const

/** 敲在哪裡、現在是第幾張；敲的可以是照片，也可以是旁邊的槌子或小圖 */
export function useSmash() {
  const [hit, setHit] = useState<SmashGlassParams['hit']>()
  const [index, setIndex] = useState(0)

  return { hit, setHit, index, setIndex }
}

interface SmashWindowProps extends ReturnType<typeof useSmash> {
  photos: readonly DraftPhoto[]
}

/** 白框裡一片一片敲得碎的照片，和它的說明 */
export function SmashWindow({ photos, hit, setHit, index, setIndex }: SmashWindowProps) {
  const t = useTranslations('drafts.red')
  const params = useMemo(() => ({ pictures: photos, frame: FRAME, hit, onReveal: setIndex }), [photos, hit, setIndex])
  const { alt } = photos[index]

  return (
    <>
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
    </>
  )
}
