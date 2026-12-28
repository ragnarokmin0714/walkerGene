import { getLocale, getTranslations } from 'next-intl/server'
import { WeekBars } from '@/components/charts/WeekBars'
import type { Work } from '@/content/types'
import { findStats } from '@/lib/stats'
import { weekBars } from '@/lib/week-bars'
import { WorkFacts } from './WorkFacts'

/** 作品頁右側：說明牌、每週提交、值得細看的地方 */
export async function WorkAside({ work }: { work: Work }) {
  const t = await getTranslations('work')
  const locale = await getLocale()
  const stats = findStats(work.slug)

  return (
    <aside className="grid content-start gap-10" data-slot="work-aside">
      <WorkFacts stats={stats} work={work} />
      {stats && <WeekBars {...await weekBars(stats)} />}
      <section className="grid gap-3">
        <h2 className="text-xl">{t('details')}</h2>
        <ul className="grid gap-3">
          {work.details[locale].map((detail) => (
            <li key={detail} className="grid grid-cols-[1rem_1fr] gap-3">
              <span aria-hidden="true" className="hexagon mt-2.5 h-2.5 w-3 bg-hall" />
              {detail}
            </li>
          ))}
        </ul>
      </section>
      {work.source && (
        <a
          className="justify-self-start underline underline-offset-4 hover:text-hall"
          href={work.source}
          rel="noreferrer"
        >
          {t('source')}
        </a>
      )}
    </aside>
  )
}
