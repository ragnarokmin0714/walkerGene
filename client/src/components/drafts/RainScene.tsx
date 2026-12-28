'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { RainBench } from '@/effects/rain-bench'

/** 雨裡的長椅；樹是一顆看不見外框的按鈕 */
export function RainScene() {
  const t = useTranslations('drafts.white')
  const [shakes, setShakes] = useState(0)
  const params = useMemo(() => ({ shakes }), [shakes])

  return (
    <div className="rain-scene">
      <div><RainBench label={t('scene')} params={params} /></div>
      <button aria-label={t('shake')} type="button" onClick={() => setShakes(shakes + 1)} />
      <p className="white-hint">{t('sceneHint')}</p>
    </div>
  )
}
