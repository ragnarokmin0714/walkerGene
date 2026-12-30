'use client'

import { useTranslations } from 'next-intl'
import { useId, useMemo, useState } from 'react'
import { CodeDial } from '@/effects/code-dial'
import type { CodeDialParams } from '@/effects/code-dial/types'
import { CutLetters } from './CutLetters'

const LONGEST = 12

/** 開鎖之後：剪紙字的名字和一句話 */
function Welcome({ name }: { name: string }) {
  const t = useTranslations('drafts.red')

  return (
    <>
      <CutLetters as="span">{name.trim().toUpperCase() || 'WALKER'}</CutLetters>
      <p>{t('welcome')}</p>
    </>
  )
}

/** 密碼轉盤和登入單。打的字只留在這個元件裡，不送出也不存 */
export function DialLogin() {
  const t = useTranslations('drafts.red')
  const id = useId()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [open, setOpen] = useState<CodeDialParams['open']>()
  const params = useMemo(() => ({ code, open }), [code, open])

  return (
    <div className="dial-login">
      <div className="red-shard dial-window" data-lock="DIAL"><div><CodeDial label={t('dial')} params={params} /></div></div>
      <form
        aria-describedby={`${id}-safe`}
        autoComplete="off"
        className="red-shard dial-form"
        onSubmit={(event) => {
          event.preventDefault()
          setOpen({})
        }}
      >
        <div>
          <label htmlFor={`${id}-name`}>{t('name')}</label>
          <input id={`${id}-name`} maxLength={LONGEST} type="text" value={name} onChange={({ target }) => setName(target.value)} />
          <label htmlFor={`${id}-code`}>{t('code')}</label>
          <input
            aria-describedby={`${id}-hint`}
            autoCapitalize="none"
            id={`${id}-code`}
            maxLength={LONGEST}
            spellCheck={false}
            type="text"
            value={code}
            onChange={({ target }) => {
              setCode(target.value)
              setOpen(undefined)
            }}
          />
          <p id={`${id}-hint`}>{t('loginHint')}</p>
          <button data-lock="UNLOCK" type="submit">{t('unlock')}</button>
          <p id={`${id}-safe`}>{t('loginSafe')}</p>
        </div>
      </form>
      <div aria-live="polite" className="dial-welcome">{open && <Welcome name={name} />}</div>
    </div>
  )
}
