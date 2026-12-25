import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { HexMark } from './HexMark'
import { MobileMenu } from './MobileMenu'
import { NavLinks } from './NavLinks'
import { SiteControls } from './SiteControls'

export async function SiteHeader() {
  const t = await getTranslations()

  return (
    <header className="sticky top-0 z-40 border-b bg-background" data-slot="site-header">
      <div className="wall flex h-16 items-center gap-4 sm:gap-8">
        <Link
          aria-label={`${t('site.wordmark')} — ${t('nav.home')}`}
          className="flex items-center gap-3 font-heading text-xl font-bold sm:text-2xl"
          href="/"
        >
          <HexMark className="h-9" />
          {t('site.wordmark')}
        </Link>
        <nav aria-label={t('nav.label')} className="hidden lg:block">
          <NavLinks className="flex gap-6 whitespace-nowrap" />
        </nav>
        <div className="ml-auto flex items-center">
          <SiteControls />
          <MobileMenu />
        </div>
      </div>
    </header>
  )
}
