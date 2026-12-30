import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { hasWallText, SPOTS, TONES } from '@/content/board'
import type { Work } from '@/content/types'
import { WORKS } from '@/content/works'
import { joinList } from '@/lib/list'
import { findStats, PROJECTS, sum, totalLines, WEEKS } from '@/lib/stats'
import { PanelContent } from './PanelContent'
import { StarMap, type StarMapProps } from './StarMap'
import { WallPanel } from './WallPanel'

/** 最大的一塊：全館的提交，一件作品一團 */
async function MapPanel() {
  const t = await getTranslations()
  const format = await getFormatter()
  const stars = WORKS.map(({ slug, name }, index): StarMapProps['stars'][number] => {
    const { weekly = [], releases = 0, latest = null, commits = 0 } = findStats(slug) ?? {}

    return {
      slug,
      name,
      weekly,
      releases,
      color: TONES[index % TONES.length],
      at: SPOTS[index % SPOTS.length],
      count: format.number(commits),
      note: [t('work.commits', { count: commits }), latest].filter(Boolean).join(' · '),
    }
  })

  return (
    <li data-panel="map" data-slot="wall-panel">
      <div className="wall-bar">
        <h2>{t('wall.map.title')}</h2>
        <p className="wall-medium">{t('wall.map.lead')}</p>
        <p className="wall-figure">{t('work.commits', { count: sum(PROJECTS.map(({ commits }) => commits)) })}</p>
      </div>
      <div className="wall-body">
        <StarMap stars={stars} text={{ map: t('wall.map.label'), legend: t('home.collection') }} weeks={WEEKS} />
      </div>
      <div className="wall-foot"><p>{t('wall.map.hint')}</p></div>
    </li>
  )
}

async function WorkPanel({ work, number }: { work: Work, number: number }) {
  const t = await getTranslations()
  const locale = await getLocale()
  const { slug, name, medium, demo, summary } = work
  const stats = findStats(slug)

  return (
    <WallPanel
      badge={demo && t('home.playable')}
      caption={hasWallText(slug) ? t(`wall.${slug}.caption`) : summary[locale]}
      figure={stats?.latest ?? t('work.commits', { count: stats?.commits ?? 0 })}
      medium={joinList(locale, medium)}
      name={name}
      number={number}
      size={t('wall.size', { count: stats ? totalLines(stats) : 0 })}
      slug={slug}
    >
      <PanelContent work={work} />
    </WallPanel>
  )
}

/**
 * 團隊看板的入口：一整面牆的面板，最大的一塊是館藏星圖，其他七塊各是一件作品。
 * 每一種外觀的網頁裡都有，由 looks/board-wall.css 決定要不要顯示；沒顯示時畫布不會載入。
 */
export async function BoardWall() {
  const t = await getTranslations('home')

  return (
    <section aria-label={t('collection')} data-slot="board-wall">
      <ul>
        <MapPanel />
        {WORKS.map((work, index) => <WorkPanel key={work.slug} number={index + 1} work={work} />)}
      </ul>
    </section>
  )
}
