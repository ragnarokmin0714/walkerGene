import { Bowlby_One_SC } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { DraftLogo } from '@/components/drafts/DraftLogo'
import { DraftNav } from '@/components/drafts/DraftNav'
import { LockOn } from '@/components/drafts/LockOn'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { GALLERY_PHOTOS } from '@/content/draft-pages'
import { HUD_MARKS, RED_DRAFT } from '@/content/drafts'
import { HudField } from '@/effects/hud-field'
import { cn } from '@/lib/utils'
import { draftBody } from '../draft-font'
import '../drafts.css'
import './nav.css'
import './red.css'

/** 圖上標題那種又重又歪的字 */
const poster = Bowlby_One_SC({ subsets: ['latin'], weight: '400', variable: '--font-poster' })

const HUD = { marks: HUD_MARKS }

/** 五頁共用的外殼：白色儀器、標誌、選單和準星。換頁時儀器不會重新開始 */
export default async function RedLayout({ children }: LayoutProps<'/[locale]/early/red'>) {
  const { nav, drafts } = await getMessages()

  return (
    <NextIntlClientProvider messages={{ nav, drafts }}>
      <RestorationBar photos={GALLERY_PHOTOS.red} work={RED_DRAFT} isDraft />
      <main className={cn('draft red', draftBody.variable, poster.variable)} data-slot="restored" id="main" tabIndex={-1}>
        <div aria-hidden="true" className="draft-backdrop"><div><HudField label="" params={HUD} /></div></div>
        <header className="red-head">
          <DraftLogo look="red" />
          <DraftNav look="red" />
        </header>
        {children}
        <LockOn />
      </main>
      <RestorationFooter isDraft />
    </NextIntlClientProvider>
  )
}
