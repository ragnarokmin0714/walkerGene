'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { InkWord } from './InkWord'

const LONGEST = 12
const DEFAULT = 'WALKER GENE'

/** 登入：寫下名字，墨就聚成那幾個字。名字只留在這個元件裡 */
export function InkSign() {
  const t = useTranslations('drafts.white')
  const [draft, setDraft] = useState('')
  const [name, setName] = useState(DEFAULT)
  const words = useMemo(() => name.split(/\s+/), [name])

  return (
    <div className="ink-login">
      <form
        autoComplete="off"
        className="ink-sign paper-card"
        onSubmit={(event) => {
          event.preventDefault()
          setName(draft.trim() || DEFAULT)
        }}
      >
        <label htmlFor="ink-name">{t('signName')}</label>
        <input aria-describedby="ink-safe" id="ink-name" maxLength={LONGEST} type="text" value={draft} onChange={({ target }) => setDraft(target.value)} />
        <button type="submit">{t('sign')}</button>
        <p id="ink-safe">{t('signHint')}</p>
      </form>
      <InkWord hint={t('signed', { name })} label={t('signature', { name })} words={words} />
    </div>
  )
}
