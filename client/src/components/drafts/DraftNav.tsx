'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Link } from '@/i18n/navigation'

/** 圖上的五個選項。前面三個接到當年真的做出來的頁面，商店從來沒有開過 */
const ITEMS = [
  { label: 'Home', href: '/early/walkergene' },
  { label: 'Gallery', href: '/early/walkergene/gallery' },
  { label: 'Shopping', href: null },
  { label: 'Q&A', href: '#about' },
  { label: 'Login', href: '/early/walkergene/login' },
] as const

/** 兩張提案共用的選單，長相各自寫在 red.css 與 white.css；按下沒有開的那一個，它會搖一搖再告訴你 */
export function DraftNav({ look }: { look: 'red' | 'white' }) {
  const t = useTranslations('drafts')
  const [isRefused, setRefused] = useState(false)
  const [isShaking, setShaking] = useState(false)

  const refuse = () => {
    setRefused(true)
    setShaking(true)
  }

  return (
    <nav aria-label={t('menu')} className={`${look}-nav`} lang="en">
      <ul>
        {ITEMS.map(({ label, href }) => (
          <li key={label} data-lock={label.toUpperCase()}>
            {href === null && (
              <button
                aria-describedby="draft-closed"
                data-refused={isShaking || undefined}
                type="button"
                onAnimationEnd={() => setShaking(false)}
                onClick={refuse}
              >
                <span>{label}</span>
              </button>
            )}
            {href?.startsWith('#') && <a href={href}><span>{label}</span></a>}
            {href?.startsWith('/') && <Link href={href}><span>{label}</span></Link>}
          </li>
        ))}
      </ul>
      <p className={`${look}-closed`} data-shown={isRefused || undefined} id="draft-closed" role="status">{isRefused && t('neverOpened')}</p>
    </nav>
  )
}
