import { getFormatter, getTranslations } from 'next-intl/server'
import { findWork } from '@/content/works'
import { Link } from '@/i18n/navigation'
import { PROJECTS, sum, totalLines } from '@/lib/stats'

const NONE = '—'

/** 圖表用到的數字全部列在這裡 */
export async function StatsTable() {
  const t = await getTranslations('data')
  const format = await getFormatter()
  const rows = PROJECTS.map((project) => ({
    slug: project.slug,
    name: findWork(project.slug)?.name ?? project.slug,
    figures: [totalLines(project), project.commits, project.tests, project.releases],
  }))
  const totals = [0, 1, 2, 3].map((column) => sum(rows.map(({ figures }) => figures[column])))
  const cell = (value: number) => (value ? format.number(value) : NONE)

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] tabular-nums [&_td]:py-3 [&_td]:pl-6 [&_td]:text-right [&_th]:py-3">
        <caption className="sr-only">{t('tableTitle')}</caption>
        <thead>
          <tr className="border-b-2 border-hall text-muted-foreground">
            <th className="text-left font-normal" scope="col">{t('project')}</th>
            {(['lines', 'commits', 'tests', 'releases'] as const).map((column) => (
              <th key={column} className="pl-6 text-right font-normal" scope="col">{t(column)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ slug, name, figures }) => (
            <tr key={slug} className="border-b">
              <th className="text-left font-medium" scope="row">
                <Link className="hover:text-hall" href={`/works/${slug}`}>{name}</Link>
              </th>
              {figures.map((value, column) => <td key={`${slug}-${totals[column]}`}>{cell(value)}</td>)}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-bold">
            <th className="text-left" scope="row">{t('total')}</th>
            {totals.map((value) => <td key={value}>{cell(value)}</td>)}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
