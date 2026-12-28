import { ArrowLeft } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { HexMark } from '@/components/site/HexMark'
import { LanguageLinks } from '@/components/site/LanguageLinks'
import { MotionToggle } from '@/components/site/MotionToggle'
import type { PhotoId } from '@/content/photos'
import type { Restoration } from '@/content/restorations'
import { Link } from '@/i18n/navigation'
import { NotesSheet } from './NotesSheet'
import { RestorationNotes } from './RestorationNotes'

interface RestorationBarProps {
  work: Restoration
  photos?: readonly PhotoId[]
  /** 照舊設計圖新做的頁面，不是還原 */
  isDraft?: boolean
  /** 只屬於這件作品的開關 */
  children?: React.ReactNode
}

/** 還原的舊站上方唯一屬於博物館的一條：出口、說明、語言和動態開關 */
export async function RestorationBar({ work, photos, isDraft = false, children }: RestorationBarProps) {
  const t = await getTranslations()
  const locale = await getLocale()

  return (
    <header className="dark sticky top-0 z-50 flex h-(--museum-bar) items-center gap-3 border-b border-line bg-background px-[clamp(0.5rem,2vw,1.5rem)] text-sm text-foreground sm:gap-5">
      <Link className="flex items-center gap-2 py-2 text-muted-foreground hover:text-foreground" href="/early">
        <ArrowLeft aria-hidden="true" className="size-4" />
        <HexMark className="h-6" />
        <span className="max-lg:sr-only">{t('nav.early')}</span>
      </Link>
      <p className="truncate font-heading text-base font-bold">
        {work.title[locale]}
        <span className="ml-3 font-normal text-muted-foreground max-sm:hidden">{work.date.slice(0, 4)}</span>
      </p>
      <div className="ml-auto flex items-center gap-1">
        {children}
        <NotesSheet closeLabel={t('restored.close')} label={t(isDraft ? 'restored.aboutDraft' : 'restored.about')}>
          <RestorationNotes photos={photos} work={work} />
        </NotesSheet>
        <LanguageLinks className="max-md:hidden" itemClassName="px-2 py-1.5" />
        <MotionToggle />
      </div>
    </header>
  )
}
