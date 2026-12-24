import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'
import { routing } from '@/i18n/routing'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import { SITE_URL } from '@/lib/site-url'
import { fontVariables } from '../fonts'
import type { Metadata, Viewport } from 'next'
import '../globals.css'

export const dynamicParams = false

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: '#0b1114',
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('site')

  return {
    metadataBase: SITE_URL,
    title: { default: t('name'), template: `%s｜${t('name')}` },
    description: t('description'),
    referrer: 'strict-origin-when-cross-origin',
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) notFound()

  const messages = await getMessages()
  const t = await getTranslations('nav')

  return (
    <html className={fontVariables} lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        {/* 只把互動元件需要的文案送到瀏覽器 */}
        <NextIntlClientProvider messages={{ nav: messages.nav, lab: messages.lab }}>
          <a
            className="sr-only z-50 bg-foreground p-4 text-background focus:not-sr-only focus:fixed"
            href="#main"
          >
            {t('skip')}
          </a>
          <SiteHeader />
          <main className="@container" id="main" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
