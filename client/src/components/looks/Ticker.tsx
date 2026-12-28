import { getTranslations } from 'next-intl/server'
import { EXHIBITS } from '@/content/exhibits'
import { WORKS } from '@/content/works'

/** 前幾件作品之後插進第一句話，其餘的作品之後是第二句 */
const HALF = Math.ceil(WORKS.length / 2)

/** 團隊看板最下面的跑馬燈：七件作品的名字，夾著兩句門口跑馬燈上的話。頁面裡都讀得到，所以對輔助工具隱藏 */
export async function Ticker() {
  const t = await getTranslations('home.sign')
  const names = WORKS.map(({ name }) => ({ text: name, isLine: false }))
  const items = [
    ...names.slice(0, HALF),
    { text: t('hours'), isLine: true },
    ...names.slice(HALF),
    { text: t('effects', { count: EXHIBITS.length }), isLine: true },
  ]

  return (
    <div aria-hidden="true" className="ticker">
      {/* 放兩份：第一份捲完時，第二份剛好接上 */}
      {['first', 'second'].map((copy) => (
        <ul key={copy}>
          {items.map(({ text, isLine }) => <li key={text} data-line={isLine}>{text}</li>)}
        </ul>
      ))}
    </div>
  )
}
