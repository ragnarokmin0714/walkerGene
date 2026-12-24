'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'

/** 切換到另一種語言，留在同一頁 */
export function LanguageLink({ className, onClick }: { className?: string, onClick?: () => void }) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const other = useLocale() === 'en' ? 'zh-TW' : 'en'

  return (
    <Link className={className} href={pathname} lang={other} locale={other} onClick={onClick}>
      {t('language')}
    </Link>
  )
}
