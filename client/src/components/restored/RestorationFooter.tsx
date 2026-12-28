import { getTranslations } from 'next-intl/server'
import { HexMark } from '@/components/site/HexMark'
import { Link } from '@/i18n/navigation'

/** 還原的舊站下方：看完之後怎麼走。isDraft 是照舊設計圖新做的頁面 */
export async function RestorationFooter({ isDraft = false }: { isDraft?: boolean }) {
  const t = await getTranslations()

  return (
    <footer className="dark border-t border-line bg-background px-[clamp(1.25rem,4vw,4rem)] py-6 text-sm text-foreground">
      <div className="mx-auto flex max-w-[88rem] flex-wrap items-center gap-x-8 gap-y-3">
        <HexMark className="h-8" />
        <p className="text-muted-foreground">{t(isDraft ? 'restored.draftFooter' : 'restored.footer', { museum: t('site.name') })}</p>
        <Link className="underline underline-offset-4 hover:text-early sm:ml-auto" href="/early">
          {t('restored.back')}
        </Link>
      </div>
    </footer>
  )
}
