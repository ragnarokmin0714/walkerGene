import { getTranslations } from 'next-intl/server'
import { HexMark } from './HexMark'

const GITHUB = 'https://github.com/ragnarokmin0714'

export async function SiteFooter() {
  const t = await getTranslations()

  return (
    <footer className="mt-24 border-t" data-slot="site-footer">
      <div className="wall flex flex-wrap items-center gap-x-10 gap-y-4 py-10 text-sm text-muted-foreground">
        <HexMark className="h-10" />
        <p className="text-base text-foreground">{t('footer.hours')}</p>
        <p className="max-w-[38rem]">{t('footer.colophon')}</p>
        <a
          className="underline decoration-line underline-offset-4 hover:text-foreground md:ml-auto"
          href={GITHUB}
          rel="noreferrer"
        >
          {t('footer.source')}
        </a>
      </div>
    </footer>
  )
}
