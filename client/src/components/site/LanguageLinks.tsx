'use client'

import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { LANGUAGES, routing } from '@/i18n/routing'
import { asset } from '@/lib/base-path'
import { cn } from '@/lib/utils'

interface LanguageLinksProps {
  className?: string
  itemClassName?: string
  /** 顯示完整名稱；沒給就只顯示簡稱 */
  full?: boolean
  onNavigate?: () => void
}

/**
 * 切換語言，留在同一頁。
 * 用一般連結整頁重新載入：換語言會連 <html> 一起換掉，寫在上面的外觀與動態設定要由開機腳本重新套用。
 */
export function LanguageLinks({ className, itemClassName, full = false, onNavigate }: LanguageLinksProps) {
  const t = useTranslations('nav')
  const path = usePathname().replace(/\/?$/, '/')
  const current = useLocale()

  return (
    <ul aria-label={t('languages')} className={cn('flex items-center', className)}>
      {routing.locales.map((locale) => (
        <li key={locale}>
          <a
            aria-current={locale === current ? 'true' : undefined}
            aria-label={full ? undefined : LANGUAGES[locale].label}
            className={cn(
              'block font-sans text-muted-foreground transition-colors hover:text-foreground aria-[current=true]:text-foreground aria-[current=true]:underline aria-[current=true]:decoration-hall aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-6',
              itemClassName,
            )}
            href={asset(`/${locale}${path}`)}
            hrefLang={locale}
            lang={locale}
            onClick={onNavigate}
          >
            {full ? LANGUAGES[locale].name : LANGUAGES[locale].short}
          </a>
        </li>
      ))}
    </ul>
  )
}
