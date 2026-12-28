import { getLocale, getTranslations } from 'next-intl/server'
import { EARLY_WORKS } from '@/content/early'
import { EXHIBITS, type Exhibit } from '@/content/exhibits'
import { WORKS } from '@/content/works'
import type { Locale } from '@/i18n/routing'
import { COMMIT_DIAL } from '@/lib/commit-dial'
import { languageTotals } from '@/lib/data-room'
import type { Hall } from '@/lib/halls'
import { Instrument } from '../looks/Instrument'
import { HereMark } from './HereMark'

interface HallHeaderProps {
  hall: Hall
  title: string
  lead: string
}

/** 每一廳裡有什麼；儀器拿來替衛星、星團和牌取名字 */
const contents: Record<Hall, (locale: Locale, exhibit: (id: Exhibit) => string) => string[]> = {
  works: () => WORKS.map(({ name }) => name),
  early: (locale) => EARLY_WORKS.map(({ title }) => title[locale]),
  data: () => languageTotals().map(({ label }) => label),
  lab: (_, exhibit) => EXHIBITS.slice(-7).map(exhibit),
}

/** 展區入口的標題牆 */
export async function HallHeader({ hall, title, lead }: HallHeaderProps) {
  const t = await getTranslations()
  const names = contents[hall](await getLocale(), (id) => t(`exhibits.${id}.name`))

  return (
    <header className="wall pt-12 pb-10 lg:pt-16">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-6" data-slot="hall-panel">
        <HereMark className="h-24 lg:h-32" hall={hall} />
        <div className="grid min-w-0 flex-[1_1_20rem] gap-3">
          <h1 className="text-[clamp(2.5rem,1.6rem+3vw,4.25rem)]">{title}</h1>
          <p className="max-w-[40rem] text-lg text-muted-foreground">{lead}</p>
          <p aria-hidden="true" className="acquired"><span>{t('console.acquired', { hall: title })}</span></p>
          <p aria-hidden="true" className="open-sign">{t('console.open')}</p>
        </div>
        <Instrument
          dial={{
            groups: COMMIT_DIAL,
            labels: { unit: t('exhibits.tickDial.captions.unit'), total: t('exhibits.tickDial.captions.total') },
          }}
          hall={hall}
          names={names}
          text={{
            scope: t('console.scope'),
            orbit: t('console.orbit'),
            board: t(`console.board.${hall}`),
            thesis: t(`console.thesis.${hall}`),
            titles: { sweep: t('console.sweep'), wave: t('console.wave'), bearing: t('console.bearing') },
          }}
        />
      </div>
    </header>
  )
}
