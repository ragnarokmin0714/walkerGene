'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { FogGlass } from '@/effects/fog-glass'
import type { FogGlassParams } from '@/effects/fog-glass/types'

/** 起霧的圓玻璃；滑鼠或手指滑過就抹開，也可以按下面的按鈕 */
export function FogLens({ scene }: Pick<FogGlassParams, 'scene'>) {
  const t = useTranslations('drafts.white')
  const [wipes, setWipes] = useState(0)
  const params = useMemo(() => ({ scene, wipes, seed: scene === 'walker' ? 12 : 27 }), [scene, wipes])

  return (
    <div className="fog-lens" data-scene={scene}>
      <div><FogGlass label={t(`fog.${scene}`)} params={params} /></div>
      <button type="button" onClick={() => setWipes(wipes + 1)}>{t('wipe')}</button>
    </div>
  )
}
