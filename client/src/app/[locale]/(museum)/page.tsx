import { getLocale, getTranslations } from 'next-intl/server'
import { BoardWall } from '@/components/board/BoardWall'
import { Entrance, type EntranceWork } from '@/components/entrance/Entrance'
import { FloorPlan } from '@/components/entrance/FloorPlan'
import { WORKS } from '@/content/works'
import { LedSign } from '@/effects/led-sign'
import { joinList } from '@/lib/list'
import { pageMetadata } from '@/lib/page-metadata'
import { doorSign } from '@/lib/sign'
import { findStats } from '@/lib/stats'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('site')

  return pageMetadata({ path: '/', description: t('description') })
}

export default async function HomePage() {
  const t = await getTranslations('home')
  const locale = await getLocale()
  const works = WORKS.map((work): EntranceWork => ({
    slug: work.slug,
    name: work.name,
    medium: joinList(locale, work.medium),
    notes: work.notes,
    playable: work.demo !== undefined,
    alert: t('fixes', { count: findStats(work.slug)?.kinds.fix ?? 0 }),
  }))
  const { segments, label } = await doorSign()
  const text = {
    collection: t('collection'),
    playable: t('playable'),
    globe: t('globe'),
    hint: t('globeHint'),
  }

  return (
    <>
      <Entrance text={text} works={works}>
        <h1 className="text-[clamp(2.5rem,1.4rem+3.6vw,4.75rem)]" data-slot="entrance-title">{t('title')}</h1>
        <p className="max-w-[34rem] text-lg text-muted-foreground">{t('lead')}</p>
      </Entrance>
      <BoardWall />
      <div className="dark border-y border-line bg-vitrine py-2" data-slot="door-sign">
        <LedSign className="h-16" label={label} params={{ segments, rows: 20 }} />
      </div>
      <FloorPlan />
    </>
  )
}
