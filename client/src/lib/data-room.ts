import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { findWork } from '@/content/works'
import { SERIES_COLORS } from './series'
import { cumulate, niceTicks } from './stack'
import { PROJECTS, sum, WEEKS } from './stats'

const NAMED_KINDS = ['feat', 'fix', 'docs', 'test'] as const

const nameOf = (slug: string): string => findWork(slug)?.name.split(' ')[0] ?? slug

/** 每一欄的日期說明 */
export async function weekLabels(): Promise<string[]> {
  const t = await getTranslations('data')
  const format = await getFormatter()

  return WEEKS.map((week) =>
    t('week', { date: format.dateTime(new Date(week), { month: 'long', day: 'numeric' }) }))
}

export interface MonthMark {
  /** 這個月第一次出現在第幾週 */
  week: number
  label: string
}

/** 橫軸上的月份刻度；第一週如果不是月初，那個月就不標，避免和下一個擠在一起 */
export async function monthMarks(): Promise<MonthMark[]> {
  const format = await getFormatter()

  return WEEKS.flatMap((week, i) => {
    const isNewMonth = i > 0 && week.slice(0, 7) !== WEEKS[i - 1].slice(0, 7)

    return isNewMonth ? [{ week: i, label: format.dateTime(new Date(week), { month: 'short' }) }] : []
  })
}

/** 成長圖的資料：每個專案的累計行數與縱軸刻度 */
export async function growthData() {
  const compact = new Intl.NumberFormat(await getLocale(), { notation: 'compact' })
  const series = PROJECTS.map((project, i) => ({
    name: nameOf(project.slug),
    color: SERIES_COLORS[i],
    totals: cumulate(project.growth),
  }))
  const peak = sum(series.map(({ totals }) => totals[totals.length - 1]))
  const ticks = niceTicks(peak).map((value) => ({ value, label: compact.format(value) }))

  return { series, ticks }
}

/** 工作室的螢幕顯示最近幾週；三台螢幕、每台四根長條 */
const STUDIO_WEEKS = 12

/** 工作室：每個專案一間房，附上最近幾週的提交數與近況 */
export async function studioRooms() {
  const t = await getTranslations('data')
  const format = await getFormatter()
  const rooms = PROJECTS.map(({ slug, weekly, last }) => {
    const weeks = weekly.slice(-STUDIO_WEEKS)
    const newest = weeks[weeks.length - 1]
    const date = format.dateTime(new Date(last), { month: 'short', day: 'numeric' })

    return {
      slug,
      weeks,
      name: nameOf(slug),
      total: sum(weeks),
      live: newest > 0,
      idle: sum(weeks) === 0,
      status: newest > 0 ? t('roomLive', { count: newest }) : t('roomQuiet', { date }),
    }
  })

  return {
    rooms,
    latest: sum(rooms.map(({ weeks }) => weeks[weeks.length - 1])),
    text: { unit: t('roomUnit', { weeks: STUDIO_WEEKS }), latest: t('studioLatest'), ring: t('studioRing') },
  }
}

export const heatRows = () =>
  PROJECTS.map(({ slug, weekly }) => ({ name: nameOf(slug), values: weekly }))

/** 把每個專案的分類數字加總 */
const tally = (tables: readonly Partial<Record<string, number>>[]): Map<string, number> => {
  const totals = new Map<string, number>()

  for (const table of tables) {
    for (const [key, value] of Object.entries(table)) {
      totals.set(key, (totals.get(key) ?? 0) + (value ?? 0))
    }
  }

  return totals
}

export const languageTotals = () =>
  [...tally(PROJECTS.map(({ lines }) => lines))]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)

/** 常見的四種提交分開列，其餘併成「其他」並排在最後 */
export async function kindTotals() {
  const t = await getTranslations('data.kinds')
  const totals = tally(PROJECTS.map(({ kinds }) => kinds))
  const named = NAMED_KINDS.map((kind) => ({ label: t(kind), value: totals.get(kind) ?? 0 }))
  const other = sum([...totals.values()]) - sum(named.map(({ value }) => value))

  return [...named.sort((a, b) => b.value - a.value), { label: t('other'), value: other }]
}
