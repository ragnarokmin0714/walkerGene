import { getFormatter, getTranslations } from 'next-intl/server'
import { sum, WEEKS, type ProjectStats } from './stats'

const SHORT = { month: 'short', day: 'numeric' } as const

/** 把每週提交整理成 WeekBars 需要的文字與數字；只留第一次提交之後的週數 */
export async function weekBars(stats: ProjectStats) {
  const t = await getTranslations()
  const format = await getFormatter()
  const start = stats.weekly.findIndex((count) => count > 0)
  const weeks = WEEKS.slice(start)
  const values = stats.weekly.slice(start)
  const day = (week: string) => format.dateTime(new Date(week), SHORT)

  return {
    title: t('data.weeklyTitle'),
    summary: t('data.weeklySummary', { weeks: weeks.length, count: sum(values) }),
    values,
    labels: weeks.map((week, i) => t('data.weekCount', { date: day(week), count: values[i] })),
    range: [day(weeks[0]), day(weeks[weeks.length - 1])] as const,
  }
}
