'use client'

import { useMemo, useState } from 'react'
import { InkLetters } from '@/effects/ink-letters'
import type { InkLettersParams } from '@/effects/ink-letters/types'
import { clickPoint } from '@/lib/click-point'

interface InkWordProps {
  /** 一個字一行；窄的畫面才會分行 */
  words: readonly string[]
  label: string
  hint: string
}

/** 一灘墨聚成的字；按一下就濺散，再慢慢聚回來 */
export function InkWord({ words, label, hint }: InkWordProps) {
  const [hit, setHit] = useState<InkLettersParams['hit']>()
  const params = useMemo(() => ({ words, hit }), [words, hit])

  return (
    <div className="ink-word">
      <button aria-describedby="letters-hint" aria-label={label} type="button" onClick={(event) => setHit(clickPoint(event))}>
        <span aria-hidden="true"><InkLetters label="" params={params} /></span>
      </button>
      <p aria-live="polite" className="white-hint" id="letters-hint">{hint}</p>
    </div>
  )
}
