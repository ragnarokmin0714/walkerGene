import { Michroma } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import { DraftLogo } from '@/components/drafts/DraftLogo'
import { DraftNav } from '@/components/drafts/DraftNav'
import { FogLens } from '@/components/drafts/FogLens'
import { InkCard, InkStage } from '@/components/drafts/InkStage'
import { InkWord } from '@/components/drafts/InkWord'
import { RainScene } from '@/components/drafts/RainScene'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { FOOT_PATH, WHITE_DRAFT, WHITE_PHOTOS, WHITE_TEXT } from '@/content/drafts'
import { FootPrints } from '@/effects/foot-prints'
import { draftPhoto } from '@/lib/draft-photo'
import { pageMetadata } from '@/lib/page-metadata'
import { cn } from '@/lib/utils'
import { draftBody } from '../draft-font'
import type { Metadata } from 'next'
import '../drafts.css'
import './white.css'

/** 圖上標題那種又寬又扁的字 */
const wide = Michroma({ subsets: ['latin'], weight: '400', variable: '--font-wide' })

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()

  return pageMetadata({ path: '/early/white/', title: WHITE_DRAFT.title[locale], description: WHITE_DRAFT.description[locale] })
}

/** 右邊那個快要看不見的背影 */
function Ghost() {
  return (
    <svg aria-hidden="true" className="white-ghost" viewBox="0 0 200 620">
      <path d="M96 20c27 0 42 22 40 50-1 21-8 33-6 45 3 14 46 18 54 52 9 38 8 120 6 190-1 40-14 60-20 78l-8 175H54l-6-175c-8-20-24-40-26-78-3-70-6-152 4-190 8-34 38-38 42-52 3-12-10-24-10-45-1-28 12-50 38-50z" />
    </svg>
  )
}

export default async function WhiteDraftPage() {
  const { nav, drafts } = await getMessages()
  const locale = await getLocale()
  const daily = WHITE_PHOTOS.daily.map((id, i) => draftPhoto(id, locale, i ? 640 : 960))

  return (
    <NextIntlClientProvider messages={{ nav, drafts }}>
      <RestorationBar photos={[...WHITE_PHOTOS.work, ...WHITE_PHOTOS.daily]} work={WHITE_DRAFT} isDraft />
      <main className={cn('draft white', draftBody.variable, wide.variable)} data-slot="restored" id="main" tabIndex={-1}>
        <div aria-hidden="true" className="white-folds"><i /><i /><i /><i /></div>
        <div aria-hidden="true" className="draft-backdrop"><div><FootPrints label="" params={FOOT_PATH} /></div></div>
        <header className="white-head">
          <DraftLogo />
          <DraftNav look="white" />
        </header>
        <section aria-labelledby="new-work" className="white-work">
          <h2 className="white-title" id="new-work" lang="en">New Work</h2>
          <FogLens scene="walker" />
          <InkStage photos={WHITE_PHOTOS.work.map((id) => draftPhoto(id, locale, 1600))} />
        </section>
        <section aria-labelledby="daily-life" className="white-daily">
          <h2 className="white-title" id="daily-life" lang="en">Daily Life</h2>
          <Ghost />
          {daily.map((photo, i) => <InkCard key={photo.id} order={i} photo={photo} />)}
          <RainScene />
        </section>
        <section aria-label="WALKER GENE" className="white-ink">
          <FogLens scene="couple" />
          <InkWord />
        </section>
        <section aria-labelledby="about-us" className="white-about" id="about">
          <h2 className="white-title" id="about-us" lang="en">About Us</h2>
          <ul>{WHITE_TEXT.who[locale].map((line) => <li key={line}>{line}</li>)}</ul>
          <div>{WHITE_TEXT.about[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </section>
      </main>
      <RestorationFooter isDraft />
    </NextIntlClientProvider>
  )
}
