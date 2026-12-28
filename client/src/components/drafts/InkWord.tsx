'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { InkLetters } from '@/effects/ink-letters'
import type { InkLettersParams } from '@/effects/ink-letters/types'
import { clickPoint } from '@/lib/click-point'

const WORDS = ['WALKER', 'GENE'] as const

/** 一灘墨聚成的字；按一下就濺散，再慢慢聚回來 */
export function InkWord() {
  const t = useTranslations('drafts.white')
  const [hit, setHit] = useState<InkLettersParams['hit']>()
  const params = useMemo(() => ({ words: WORDS, hit }), [hit])

  return (
    <div className="ink-word">
      <button aria-describedby="letters-hint" aria-label={t('letters')} type="button" onClick={(event) => setHit(clickPoint(event))}>
        <span aria-hidden="true"><InkLetters label="" params={params} /></span>
      </button>
      <p className="white-hint" id="letters-hint">{t('lettersHint')}</p>
    </div>
  )
}
