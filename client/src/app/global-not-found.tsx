import { HexMark } from '@/components/site/HexMark'
import { asset } from '@/lib/base-path'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import en from '../../messages/en.json'
import zh from '../../messages/zh-TW.json'
import { fontVariables } from './fonts'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = { title: `404｜${zh.site.name}`, robots: { index: false } }

/** 找不到頁面時不知道訪客的語言，兩種都放 */
export default function GlobalNotFound() {
  return (
    <html className={fontVariables} lang="zh-TW" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <main className="wall grid min-h-dvh content-center gap-12 py-16 md:grid-cols-[auto_1fr_1fr] md:gap-16">
          <HexMark className="h-32" />
          {([['zh-TW', zh], ['en', en]] as const).map(([locale, messages]) => (
            <section key={locale} className="grid content-start gap-4" lang={locale}>
              <h1 className="text-4xl">{messages.notFound.title}</h1>
              <p className="max-w-[28rem] text-muted-foreground">{messages.notFound.text}</p>
              <a className="justify-self-start underline underline-offset-8" href={asset(`/${locale}/`)}>
                {messages.notFound.home}
              </a>
            </section>
          ))}
        </main>
      </body>
    </html>
  )
}
