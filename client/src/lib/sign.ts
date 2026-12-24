import { getLocale, getTranslations } from 'next-intl/server'
import { EXHIBITS } from '@/content/exhibits'
import { WORKS } from '@/content/works'
import { HALL_LIGHTS } from './halls'
import { joinList } from './list'
import { PROJECTS } from './stats'

const shortName = (name: string) => name.split(' ')[0]

/** 門口跑馬燈的內容：招呼，加上從館藏與統計算出來的近況 */
export async function doorSign() {
  const t = await getTranslations('home.sign')
  const locale = await getLocale()
  const newest = PROJECTS.map(({ weekly }) => weekly[weekly.length - 1])
  const most = Math.max(...newest)
  const busiest = WORKS.find(({ slug }) => slug === PROJECTS[newest.indexOf(most)].slug)
  const playable = WORKS.filter(({ demo }) => demo).map(({ name }) => shortName(name))
  const segments = [
    { text: t('welcome'), color: HALL_LIGHTS.lab },
    { text: t('hours'), color: HALL_LIGHTS.early },
    { text: t('playable', { names: joinList(locale, playable) }), color: HALL_LIGHTS.works },
    ...(busiest && most > 0
      ? [{ text: t('busiest', { name: shortName(busiest.name), count: most }), color: HALL_LIGHTS.data }]
      : []),
    { text: t('effects', { count: EXHIBITS.length }), color: HALL_LIGHTS.lab },
  ]

  return { segments, label: segments.map(({ text }) => text).join(t('separator')) }
}
