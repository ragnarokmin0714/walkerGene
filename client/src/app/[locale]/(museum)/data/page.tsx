import { getFormatter, getTranslations } from 'next-intl/server'
import { GrowthChart } from '@/components/data/GrowthChart'
import { HeatGrid } from '@/components/data/HeatGrid'
import { RankBars } from '@/components/data/RankBars'
import { StatsTable } from '@/components/data/StatsTable'
import { Studio } from '@/components/data/Studio'
import { Totals } from '@/components/data/Totals'
import { HallHeader } from '@/components/site/HallHeader'
import { Vitrine } from '@/components/site/Vitrine'
import {
  growthData, heatRows, kindTotals, languageTotals, monthMarks, studioRooms, weekLabels,
} from '@/lib/data-room'
import { pageMetadata } from '@/lib/page-metadata'
import { GENERATED, PROJECTS, sum, totalLines } from '@/lib/stats'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations()

  return pageMetadata({ path: '/data/', title: t('data.title'), description: t('halls.data') })
}

/** 主展品：總行數與提交組成的球 */
async function TotalsPanel() {
  const t = await getTranslations('data')
  const lines = sum(PROJECTS.map(totalLines))
  const commits = sum(PROJECTS.map((project) => project.commits))

  return (
    <section
      className="dark min-w-0 border border-line bg-vitrine p-[clamp(1.25rem,3vw,2.5rem)] text-foreground lg:col-span-2"
      data-slot="vitrine"
    >
      <Totals
        commits={commits}
        figures={[
          { label: t('commits'), value: commits },
          { label: t('tests'), value: sum(PROJECTS.map((project) => project.tests)) },
          { label: t('releases'), value: sum(PROJECTS.map((project) => project.releases)) },
        ]}
        lines={lines}
        text={{
          lines: t('linesTotal'),
          linesLabel: t('linesTotalLabel', { count: lines }),
          sphere: t('sphere', { count: commits }),
        }}
      />
    </section>
  )
}

export default async function DataPage() {
  const t = await getTranslations('data')
  const format = await getFormatter()
  const axis = { weeks: await weekLabels(), months: await monthMarks() }
  const date = format.dateTime(new Date(GENERATED), { dateStyle: 'long' })

  return (
    <div data-hall="data">
      <HallHeader hall="data" lead={t('lead', { date })} title={t('title')} />
      <div className="wall grid gap-6 lg:grid-cols-2">
        <TotalsPanel />
        <Vitrine className="lg:col-span-2" lead={t('studioLead')} title={t('studioTitle')}>
          <Studio {...await studioRooms()} />
        </Vitrine>
        <Vitrine className="lg:col-span-2" lead={t('growthLead')} title={t('growthTitle')}>
          <GrowthChart {...axis} {...await growthData()} text={{ week: t('weekSlider'), total: t('total') }} />
        </Vitrine>
        <Vitrine className="lg:col-span-2" lead={t('weeklyLead')} title={t('weeklyTitle')}>
          <HeatGrid
            {...axis}
            rows={heatRows()}
            text={{ caption: t('weeklyTitle'), few: t('few'), many: t('many'), unit: t('times') }}
          />
        </Vitrine>
        <Vitrine lead={t('linesUnit')} title={t('languagesTitle')}>
          <RankBars items={languageTotals()} />
        </Vitrine>
        <Vitrine lead={t('kindsLead')} title={t('kindsTitle')}>
          <RankBars items={await kindTotals()} />
        </Vitrine>
        <section className="grid gap-4 pt-14 lg:col-span-2">
          <h2 className="text-3xl">{t('tableTitle')}</h2>
          <StatsTable />
          <p className="text-sm text-muted-foreground">{t('testsNote')}</p>
        </section>
      </div>
    </div>
  )
}
