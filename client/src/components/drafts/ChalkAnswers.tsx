'use client'

import { useTranslations } from 'next-intl'
import { useId, useState } from 'react'
import type { DraftQuestion } from '@/content/draft-questions'
import { Slate } from './Slate'

/** 讓字的邊緣像粉筆一樣粗糙 */
function ChalkGrain() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <filter id="chalk-grain">
        <feTurbulence baseFrequency="0.9" numOctaves="2" seed="7" type="fractalNoise" />
        <feDisplacementMap in="SourceGraphic" scale="1.6" />
      </filter>
    </svg>
  )
}

/** 黑板上的問與答：左邊選題目，右邊用粉筆一行一行寫出答案 */
export function ChalkAnswers({ items }: { items: readonly DraftQuestion[] }) {
  const t = useTranslations('drafts.red')
  const id = useId()
  const [chosen, setChosen] = useState<number | null>(null)

  return (
    <Slate>
      <ChalkGrain />
      <ol aria-label={t('questions')} className="chalk-questions">
        {items.map(({ question }, i) => (
          <li key={question}>
            <button
              aria-controls={`${id}-${i}`}
              aria-expanded={i === chosen}
              data-lock={`Q${i + 1}`}
              type="button"
              onClick={() => setChosen(i === chosen ? null : i)}
            >
              {question}
            </button>
          </li>
        ))}
      </ol>
      {/* 每個答案都疊在同一格，換題目時黑板才不會忽大忽小 */}
      <div aria-live="polite" className="chalk-answers">
        <p data-shown={chosen === null || undefined}>{t('chooseQuestion')}</p>
        {items.map(({ answer }, i) => (
          <p key={answer} data-shown={i === chosen || undefined} id={`${id}-${i}`}><span>{answer}</span></p>
        ))}
      </div>
    </Slate>
  )
}
