import { Michroma } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { DraftLogo } from '@/components/drafts/DraftLogo'
import { DraftNav } from '@/components/drafts/DraftNav'
import { Trail } from '@/components/drafts/Trail'
import { WhiteSwitch } from '@/components/drafts/WhiteSwitch'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { GALLERY_PHOTOS } from '@/content/draft-pages'
import { WHITE_DRAFT } from '@/content/drafts'
import { cn } from '@/lib/utils'
import { draftBody } from '../draft-font'
import '../drafts.css'
import './white.css'
import './light.css'

/** 圖上標題那種又寬又扁的字 */
const wide = Michroma({ subsets: ['latin'], weight: '400', variable: '--font-wide' })

/** 五頁共用的外殼：兩個版本的背景、標誌和選單 */
export default async function WhiteLayout({ children }: LayoutProps<'/[locale]/early/white'>) {
  const { nav, drafts } = await getMessages()

  return (
    <NextIntlClientProvider messages={{ nav, drafts }}>
      <RestorationBar photos={GALLERY_PHOTOS.white} work={WHITE_DRAFT} isDraft><WhiteSwitch /></RestorationBar>
      <main className={cn('draft white', draftBody.variable, wide.variable)} data-slot="restored" id="main" tabIndex={-1}>
        <div aria-hidden="true" className="white-folds"><i /><i /><i /><i /></div>
        <div aria-hidden="true" className="draft-backdrop"><div><Trail /></div></div>
        <header className="white-head">
          <DraftLogo look="white" />
          <DraftNav look="white" />
        </header>
        {children}
      </main>
      <RestorationFooter isDraft />
    </NextIntlClientProvider>
  )
}
