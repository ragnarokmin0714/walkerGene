import { HexMark } from '@/components/site/HexMark'
import { SubsetFont } from '@/components/site/SubsetFont'
import { routing } from '@/i18n/routing'
import { asset } from '@/lib/base-path'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import en from '../../messages/en.json'
import ja from '../../messages/ja.json'
import zh from '../../messages/zh-TW.json'
import { fontVariables } from './fonts'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = { title: `404｜${zh.site.name}`, robots: { index: false } }

const MESSAGES = { 'zh-TW': zh, en, ja }

/** 找不到頁面時不知道訪客的語言，每種都放 */
export default function GlobalNotFound() {
  return (
    <html className={fontVariables} lang="zh-TW" suppressHydrationWarning>
      <head>
        <SubsetFont locales={routing.locales} name="headline" />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <main className="wall grid min-h-dvh content-center gap-12 py-16 lg:grid-cols-[auto_1fr_1fr_1fr] lg:gap-14">
          <HexMark className="h-32" />
          {routing.locales.map((locale) => {
            const { notFound } = MESSAGES[locale]

            return (
              <section key={locale} className="grid content-start gap-4 font-sans" lang={locale}>
                <h1 className="text-3xl">{notFound.title}</h1>
                <p className="max-w-[28rem] text-muted-foreground">{notFound.text}</p>
                <a className="justify-self-start underline underline-offset-8" href={asset(`/${locale}/`)}>
                  {notFound.home}
                </a>
              </section>
            )
          })}
        </main>
      </body>
    </html>
  )
}
