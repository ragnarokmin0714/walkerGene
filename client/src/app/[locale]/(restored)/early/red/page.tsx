import { Bowlby_One_SC } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { Blackboard } from '@/components/drafts/Blackboard'
import { CutLetters } from '@/components/drafts/CutLetters'
import { DraftLogo } from '@/components/drafts/DraftLogo'
import { DraftNav } from '@/components/drafts/DraftNav'
import { LockOn } from '@/components/drafts/LockOn'
import { SmashStage } from '@/components/drafts/SmashStage'
import { Reveal } from '@/components/personal/Reveal'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { HUD_MARKS, RED_DRAFT, RED_PHOTOS, RED_TEXT } from '@/content/drafts'
import { HudField } from '@/effects/hud-field'
import { draftPhoto } from '@/lib/draft-photo'
import { pageMetadata } from '@/lib/page-metadata'
import { cn } from '@/lib/utils'
import { draftBody } from '../draft-font'
import type { Metadata } from 'next'
import '../drafts.css'
import './red.css'
import './board.css'

/** 圖上標題那種又重又歪的字 */
const poster = Bowlby_One_SC({ subsets: ['latin'], weight: '400', variable: '--font-poster' })

const HUD = { marks: HUD_MARKS }

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()

  return pageMetadata({ path: '/early/red/', title: RED_DRAFT.title[locale], description: RED_DRAFT.description[locale] })
}

/** 走路的人，用粉筆畫在作者的位置 */
function ChalkWalker() {
  return (
    <svg aria-hidden="true" className="board-walker" viewBox="0 0 120 150">
      <circle cx="62" cy="24" r="14" />
      <path d="M60 39 L56 84 M57 50 L34 66 L26 84 M58 50 L80 64 L94 56 M56 84 L38 110 L24 136 M56 84 L78 106 L84 138 M24 136 L12 134 M84 138 L98 136" />
      <path d="M4 145 L116 145 M70 12 L88 8 M74 20 L92 22" />
    </svg>
  )
}

export default async function RedDraftPage() {
  const { nav, drafts } = await getMessages()
  const locale = await getLocale()

  return (
    <NextIntlClientProvider messages={{ nav, drafts }}>
      <RestorationBar photos={[...RED_PHOTOS.work, ...RED_PHOTOS.daily]} work={RED_DRAFT} isDraft />
      <main className={cn('draft red', draftBody.variable, poster.variable)} data-slot="restored" id="main" tabIndex={-1}>
        <div aria-hidden="true" className="draft-backdrop"><div><HudField label="" params={HUD} /></div></div>
        <header className="red-head">
          <DraftLogo />
          <DraftNav look="red" />
        </header>
        <SmashStage photos={RED_PHOTOS.work.map((id) => draftPhoto(id, locale, 1600))} />
        <Reveal aria-label="Daily life" className="red-daily" role="region">
          <div className="red-shard red-daily-title" data-lock="DAILY LIFE"><CutLetters>DAILY LIFE</CutLetters></div>
          <Blackboard photos={RED_PHOTOS.daily.map((id) => draftPhoto(id, locale, 960))}>
            <p className="board-by" lang="en"><strong>BY</strong><ChalkWalker /><span>WALKER GENE</span></p>
          </Blackboard>
        </Reveal>
        <Reveal aria-label="About us" className="red-about" id="about" role="region">
          <div className="red-shard red-about-title" data-lock="ABOUT US"><CutLetters>ABOUT US</CutLetters></div>
          <div className="red-panel">
            <div>
              <ul>{RED_TEXT.who[locale].map((line) => <li key={line}>{line}</li>)}</ul>
              <div>{RED_TEXT.about[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            </div>
          </div>
        </Reveal>
        <LockOn />
      </main>
      <RestorationFooter isDraft />
    </NextIntlClientProvider>
  )
}
