import { getFormatter, getTranslations } from 'next-intl/server'
import { GENERATED, PROJECTS, sum, totalLines } from '@/lib/stats'

/**
 * 館內的數字，以及這一頁捲到哪裡。諜報螢幕固定在最下面一列，團隊看板排在頁首下面。
 * 數據室有同樣的數字，所以對輔助工具隱藏。
 */
export async function StatusBar() {
  const t = await getTranslations('console')
  const format = await getFormatter()
  const figures = [
    [t('works'), format.number(PROJECTS.length)],
    [t('lines'), format.number(sum(PROJECTS.map(totalLines)))],
    [t('commits'), format.number(sum(PROJECTS.map(({ commits }) => commits)))],
    [t('tests'), format.number(sum(PROJECTS.map(({ tests }) => tests)))],
    [t('updated'), GENERATED.slice(0, 10)],
  ]

  return (
    <div aria-hidden="true" className="status-bar">
      <dl className="status-figures">
        {figures.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <span className="status-scroll"><span /></span>
    </div>
  )
}
