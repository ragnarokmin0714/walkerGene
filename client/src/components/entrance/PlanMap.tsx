import { getLocale, getTranslations } from 'next-intl/server'
import { EARLY_WORKS } from '@/content/early'
import { EXHIBITS } from '@/content/exhibits'
import { WORKS } from '@/content/works'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { hallHref, HEXAGONS, HEXAGON_VIEWBOX, hexagonPoints, type Hall } from '@/lib/halls'
import { PROJECTS, sum, totalLines } from '@/lib/stats'

/** 每個展區放一個看得出分量的數字：幾件作品、從哪一年、多少行程式、幾種特效 */
const figures = (locale: Locale): Record<Hall, string> => ({
  works: String(WORKS.length),
  early: EARLY_WORKS[0].date.slice(0, 4),
  data: new Intl.NumberFormat(locale, { notation: 'compact' }).format(sum(PROJECTS.map(totalLines))),
  lab: String(EXHIBITS.length),
})

/**
 * 舊標誌的四個六角形，每一格是一個展區，用滑鼠也能直接點。
 * 旁邊的清單有相同的連結，所以整張圖對輔助工具隱藏。
 */
export async function PlanMap({ className }: { className?: string }) {
  const t = await getTranslations('nav')
  const values = figures(await getLocale())

  return (
    <svg aria-hidden="true" className={className} viewBox={HEXAGON_VIEWBOX}>
      {HEXAGONS.map(({ hall, x, y }) => (
        <Link key={hall} className="group" data-hall={hall} href={hallHref(hall)} tabIndex={-1}>
          <polygon
            className="fill-hall stroke-hall stroke-[0.5] transition-[fill-opacity] duration-300 [fill-opacity:0.08] group-hover:[fill-opacity:0.28]"
            points={hexagonPoints(x, y, 0.7)}
          />
          <text className="fill-hall font-heading text-[7px] font-bold" textAnchor="middle" x={x} y={y - 0.5}>
            {values[hall]}
          </text>
          <text className="fill-foreground font-heading text-[4.2px] font-bold" textAnchor="middle" x={x} y={y + 6}>
            {t(hall)}
          </text>
        </Link>
      ))}
    </svg>
  )
}
