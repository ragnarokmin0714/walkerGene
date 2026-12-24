import type { MonthMark } from '@/lib/data-room'
import { cn } from '@/lib/utils'

interface MonthAxisProps {
  months: readonly MonthMark[]
  /** 整條軸代表幾週 */
  span: number
  className?: string
}

/** 每週圖表共用的月份刻度 */
export function MonthAxis({ months, span, className }: MonthAxisProps) {
  return (
    <div aria-hidden="true" className={cn('relative h-5 text-xs text-muted-foreground', className)}>
      {months.map(({ week, label }) => (
        <span
          key={week}
          className="absolute border-l border-input pl-1 leading-4 whitespace-nowrap"
          style={{ left: `${week / span * 100}%` }}
        >
          {label}
        </span>
      ))}
    </div>
  )
}
