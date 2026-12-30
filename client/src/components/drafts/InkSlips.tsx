'use client'

import { useTranslations } from 'next-intl'
import { useId, useState } from 'react'
import type { DraftQuestion } from '@/content/draft-questions'
import { clickPoint } from '@/lib/click-point'

/** 讓墨的邊緣暈得不整齊 */
function InkEdge() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <filter height="140%" id="ink-edge" width="120%" x="-10%" y="-20%">
        <feTurbulence baseFrequency="0.018" numOctaves="4" seed="3" type="fractalNoise" />
        <feDisplacementMap in="SourceGraphic" scale="46" />
      </filter>
    </svg>
  )
}

/** 一張紙條：按哪裡，墨就從哪裡暈開，答案寫在墨上 */
function InkSlip({ question, answer }: DraftQuestion) {
  const id = useId()
  const [isOpen, setOpen] = useState(false)
  /** 橫的是比例，直的是像素：答案打開之後紙條會變高 */
  const [[x, y], setPoint] = useState<readonly [number, number]>([0.1, 24])

  return (
    <li className="ink-slip" data-open={isOpen || undefined} style={{ '--x': x, '--y': `${y}px` } as React.CSSProperties}>
      <span aria-hidden="true" className="ink-spread"><i /></span>
      <button
        aria-controls={id}
        aria-expanded={isOpen}
        type="button"
        onClick={(event) => {
          const [left, top] = clickPoint(event).at ?? [0.1, 0.5]

          setPoint([left, top * event.currentTarget.offsetHeight])
          setOpen(!isOpen)
        }}
      >
        {question}
      </button>
      <div inert={!isOpen}><p id={id}>{answer}</p></div>
    </li>
  )
}

/** 問與答：一疊紙條 */
export function InkSlips({ items }: { items: readonly DraftQuestion[] }) {
  const t = useTranslations('drafts.white')

  return (
    <div className="ink-slips">
      <InkEdge />
      <p className="white-hint">{t('slipHint')}</p>
      <ul>{items.map((item) => <InkSlip key={item.question} {...item} />)}</ul>
    </div>
  )
}
