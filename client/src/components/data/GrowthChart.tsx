'use client'

import { useLocale } from 'next-intl'
import { useState } from 'react'
import type { MonthMark } from '@/lib/data-room'
import { GrowthPlot } from './GrowthPlot'
import { MonthAxis } from './MonthAxis'

export interface GrowthSeries {
  name: string
  color: string
  /** 每週結束時的累計行數 */
  totals: readonly number[]
}

export interface Tick {
  value: number
  label: string
}

interface GrowthChartProps {
  series: readonly GrowthSeries[]
  weeks: readonly string[]
  months: readonly MonthMark[]
  /** 縱軸刻度；最後一個就是圖的上緣 */
  ticks: readonly Tick[]
  text: { week: string, total: string }
}

/** 疊起來的面積圖：指到哪一週，旁邊的清單就換成那一週的數字；下方滑桿也能用鍵盤操作 */
export function GrowthChart({ series, weeks, months, ticks, text }: GrowthChartProps) {
  const locale = useLocale()
  const last = weeks.length - 1
  const [week, setWeek] = useState(last)
  const total = series.reduce((all, { totals }) => all + totals[week], 0)

  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3 gap-y-2">
        <GrowthPlot last={last} series={series} ticks={ticks} week={week} onPick={setWeek} />
        <MonthAxis className="col-start-2" months={months} span={last} />
        <input
          aria-label={text.week}
          aria-valuetext={weeks[week]}
          className="col-start-2 h-6 w-full cursor-pointer accent-hall"
          max={last}
          min={0}
          type="range"
          value={week}
          onChange={(event) => setWeek(event.currentTarget.valueAsNumber)}
        />
      </div>
      <div className="grid content-start gap-3 tabular-nums">
        <p className="border-b pb-3 text-muted-foreground">{weeks[week]}</p>
        <ul className="grid gap-1.5">
          {series.map(({ name, color, totals }) => (
            <li key={name} className="flex items-center gap-3">
              <span aria-hidden="true" className="size-3 rounded-xs" style={{ background: color }} />
              <span className="truncate text-muted-foreground">{name}</span>
              <span className="ml-auto font-medium">{totals[week].toLocaleString(locale)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t pt-3">
          <span className="text-muted-foreground">{text.total}</span>
          <span className="font-bold">{total.toLocaleString(locale)}</span>
        </p>
      </div>
    </div>
  )
}
