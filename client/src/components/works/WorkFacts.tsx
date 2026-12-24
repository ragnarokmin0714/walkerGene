import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import type { Work } from '@/content/types'
import { accession } from '@/content/works'
import { joinList } from '@/lib/list'
import { totalLines, type ProjectStats } from '@/lib/stats'

/** 起訖日期與規模，全部來自 Git 紀錄 */
async function statRows(stats: ProjectStats): Promise<[string, string[]][]> {
  const t = await getTranslations('work')
  const format = await getFormatter()
  const period = format.dateTimeRange(new Date(stats.first), new Date(stats.last), {
    year: 'numeric',
    month: 'long',
  })
  const size = [
    t('lines', { count: totalLines(stats) }),
    t('commits', { count: stats.commits }),
    ...stats.tests ? [t('tests', { count: stats.tests })] : [],
    ...stats.latest ? [t('releases', { count: stats.releases, latest: stats.latest })] : [],
  ]

  return [[t('period'), [period]], [t('size'), size]]
}

/** 展品說明牌 */
export async function WorkFacts({ work, stats }: { work: Work, stats?: ProjectStats }) {
  const t = await getTranslations()
  const locale = await getLocale()
  const rows: [string, string[]][] = [
    [t('work.accession'), [accession(work)]],
    [t('works.filter'), [t(`works.kinds.${work.kind}`)]],
    [t('work.medium'), [joinList(locale, work.medium)]],
    ...stats ? await statRows(stats) : [],
  ]

  return (
    <dl className="border-t">
      {rows.map(([term, values]) => (
        <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-b py-3">
          <dt className="text-muted-foreground">{term}</dt>
          {values.map((value) => <dd key={value} className="col-start-2">{value}</dd>)}
        </div>
      ))}
    </dl>
  )
}
