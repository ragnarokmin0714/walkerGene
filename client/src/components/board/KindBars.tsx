import { getFormatter, getTranslations } from 'next-intl/server'
import { findStats } from '@/lib/stats'

/** 有名字的四種，其他的加在一起 */
const NAMED = ['feat', 'docs', 'fix', 'test'] as const

/** 一件作品的提交都在做什麼：一種一條，長度照次數 */
export async function KindBars({ slug }: { slug: string }) {
  const t = await getTranslations('data.kinds')
  const format = await getFormatter()
  const { kinds = {}, commits = 0 } = findStats(slug) ?? {}
  const named = NAMED.map((kind) => ({ kind: kind as typeof kind | 'other', count: kinds[kind] ?? 0 }))
  const rest = commits - named.reduce((total, { count }) => total + count, 0)
  const rows = [...named, { kind: 'other' as const, count: rest }]
  const most = Math.max(1, ...rows.map(({ count }) => count))

  return (
    <dl className="kind-bars">
      {rows.map(({ kind, count }) => (
        <div key={kind}>
          <dt>{t(kind)}</dt>
          <dd>
            <span aria-hidden="true" style={{ width: `${count / most * 100}%` }} />
            {format.number(count)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
