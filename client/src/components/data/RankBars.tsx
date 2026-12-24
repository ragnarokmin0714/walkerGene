import { getFormatter } from 'next-intl/server'

interface RankBarsProps {
  items: readonly { label: string, value: number }[]
}

/** 橫條排行，順序由資料決定；每一條都直接標出數字，不需要圖例 */
export async function RankBars({ items }: RankBarsProps) {
  const format = await getFormatter()
  const max = Math.max(...items.map(({ value }) => value))

  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2.5">
      {items.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-4 min-w-0.5 shrink rounded-r-[4px] bg-hall"
              style={{ width: `${value / max * 100}%` }}
            />
            <span className="tabular-nums">{format.number(value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
