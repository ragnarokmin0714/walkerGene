import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { SubsetFont } from '@/components/site/SubsetFont'
import { routing } from '@/i18n/routing'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import { SITE_URL } from '@/lib/site-url'
import { fontVariables } from '../fonts'
import type { Metadata, Viewport } from 'next'
import '../globals.css'

export const dynamicParams = false

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export const viewport: Viewport = {
  colorScheme: 'light dark',
  // 預設外觀（論文稿）的紙色
  themeColor: '#fafaf8',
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

/** 所有頁面共用的外殼。頁首和頁尾由 (museum) 與 (restored) 各自決定 */
export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) notFound()

  const { nav } = await getMessages()

  return (
    <html className={fontVariables} lang={locale} suppressHydrationWarning>
      <head>
        <SubsetFont locales={[locale]} name="headline" />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        {/* 只把每一頁都有的互動元件需要的文案送到瀏覽器；其他頁面自己再包一層 */}
        <NextIntlClientProvider messages={{ nav }}>
          <a
            className="sr-only z-50 bg-foreground p-4 text-background focus:not-sr-only focus:fixed"
            href="#main"
          >
            {nav.skip}
          </a>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
