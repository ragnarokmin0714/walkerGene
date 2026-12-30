'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { useTranslations } from 'next-intl'
import type { DraftPage } from '@/content/draft-pages'
import type { DraftLook } from '@/content/drafts'
import { Link } from '@/i18n/navigation'

/** 圖上的五個選項；首頁沒有自己的一段網址 */
const ITEMS: readonly { label: string, page: DraftPage | null }[] = [
  { label: 'Home', page: null },
  { label: 'Gallery', page: 'gallery' },
  { label: 'Shopping', page: 'shopping' },
  { label: 'Q&A', page: 'qa' },
  { label: 'Login', page: 'login' },
]

/** 兩個作品共用的選單，長相各自寫在 red.css 與 white.css */
export function DraftNav({ look }: { look: DraftLook }) {
  const t = useTranslations('drafts')
  const current = useSelectedLayoutSegment()

  return (
    <nav aria-label={t('menu')} className={`${look}-nav`} lang="en">
      <ul>
        {ITEMS.map(({ label, page }) => (
          <li key={label} data-lock={label.toUpperCase()}>
            <Link aria-current={current === page ? 'page' : undefined} href={page ? `/early/${look}/${page}` : `/early/${look}`}>
              <span><span>{label}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
