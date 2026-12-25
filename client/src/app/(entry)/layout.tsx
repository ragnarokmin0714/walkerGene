import { SubsetFont } from '@/components/site/SubsetFont'
import { routing } from '@/i18n/routing'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import { SITE_URL } from '@/lib/site-url'
import messages from '../../../messages/zh-TW.json'
import { fontVariables } from '../fonts'
import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: `${messages.site.name}｜WalkerGene`,
  description: messages.site.description,
}

/** 網站根目錄只負責選語言，所以有自己的外框 */
export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={fontVariables} lang="zh-TW" suppressHydrationWarning>
      <head>
        <SubsetFont locales={routing.locales} name="headline" />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
