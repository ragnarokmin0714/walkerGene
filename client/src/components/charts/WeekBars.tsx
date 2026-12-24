'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface WeekBarsProps {
  title: string
  /** 沒有指到任何一週時顯示的總結，同時是整張圖的文字說明 */
  summary: string
  values: readonly number[]
  /** 每一根長條的完整說明，例如「8 月 3 日那週：12 次提交」 */
  labels: readonly string[]
  /** 橫軸兩端的日期 */
  range: readonly [string, string]
  className?: string
}

/** 每週一根長條；指到哪一根，右上角就換成那一週的數字 */
export function WeekBars({ title, summary, values, labels, range, className }: WeekBarsProps) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(...values, 1)

  return (
    <figure className={cn('grid gap-2', className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {active === null ? summary : labels[active]}
        </span>
      </figcaption>
      <div
        aria-label={summary}
        className="flex h-24 border-b"
        role="img"
        onPointerLeave={() => setActive(null)}
      >
        {values.map((value, week) => (
          <div
            key={labels[week]}
            className="group/bar flex flex-1 items-end justify-center px-px"
            onPointerEnter={() => setActive(week)}
          >
            <div
              className="w-full max-w-6 rounded-t-[4px] bg-hall transition-opacity group-hover/bar:opacity-60"
              style={{ height: `${value / max * 100}%` }}
            />
          </div>
        ))}
      </div>
      <p aria-hidden="true" className="flex justify-between text-sm text-muted-foreground">
        <span>{range[0]}</span>
        <span>{range[1]}</span>
      </p>
    </figure>
  )
}
