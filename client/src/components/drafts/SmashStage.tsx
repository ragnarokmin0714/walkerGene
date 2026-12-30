'use client'

import { Hammer } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { DraftPhoto } from '@/lib/draft-photo'
import { CutLetters } from './CutLetters'
import { SmashWindow, useSmash } from './SmashWindow'

/** 最新作品：左邊是標題和槌子，右邊是一片一片敲得碎的照片 */
export function SmashStage({ photos }: { photos: readonly DraftPhoto[] }) {
  const t = useTranslations('drafts.red')
  const smash = useSmash()

  return (
    <section aria-label="New work" className="red-work">
      <div className="red-shard red-work-title" data-lock="NEW WORK"><CutLetters>NEW WORK</CutLetters></div>
      <button className="red-shard red-hammer" data-lock="SMASH" type="button" onClick={() => smash.setHit({})}>
        <span>
          <Hammer aria-hidden="true" />
          <strong>{t('smash')}</strong>
          <small>{t('smashHint')}</small>
        </span>
      </button>
      <SmashWindow photos={photos} {...smash} />
    </section>
  )
}
