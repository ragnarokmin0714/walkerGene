import { getLocale, getTranslations } from 'next-intl/server'
import { FogLens } from '@/components/drafts/FogLens'
import { InkCard } from '@/components/drafts/InkCard'
import { InkStage } from '@/components/drafts/InkStage'
import { InkWord } from '@/components/drafts/InkWord'
import { RainScene } from '@/components/drafts/RainScene'
import { WHITE_STORY } from '@/content/draft-story'
import { WHITE_DRAFT, WHITE_PHOTOS, WHITE_TEXT } from '@/content/drafts'
import { draftPhoto } from '@/lib/draft-photo'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

/** 墨滴聚成的字 */
const WORDS = ['WALKER', 'GENE'] as const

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
  const t = await getTranslations('drafts.white')
  const locale = await getLocale()
  const { work, daily } = WHITE_PHOTOS

  return (
    <>
      <section aria-labelledby="new-work" className="white-work">
        <h2 className="white-title" id="new-work" lang="en">New Work</h2>
        <FogLens scene="walker" />
        <InkStage photos={work.map((id) => draftPhoto(id, locale, 1600))} stories={work.map((id) => WHITE_STORY[id][locale])} />
      </section>
      <section aria-labelledby="daily-life" className="white-daily">
        <h2 className="white-title" id="daily-life" lang="en">Daily Life</h2>
        <Ghost />
        {daily.map((id, i) => <InkCard key={id} order={i} photo={draftPhoto(id, locale, i ? 640 : 960)} story={WHITE_STORY[id][locale]} />)}
        <RainScene />
      </section>
      <section aria-label="WALKER GENE" className="white-ink">
        <FogLens scene="couple" />
        <InkWord hint={t('lettersHint')} label={t('letters')} words={WORDS} />
      </section>
      <section aria-labelledby="about-us" className="white-about" id="about">
        <h2 className="white-title" id="about-us" lang="en">About Us</h2>
        <ul>{WHITE_TEXT.who[locale].map((line) => <li key={line}>{line}</li>)}</ul>
        <div>{WHITE_TEXT.about[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      </section>
    </>
  )
}
