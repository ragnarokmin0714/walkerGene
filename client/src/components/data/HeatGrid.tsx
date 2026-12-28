'use client'

import { useState } from 'react'
import type { MonthMark } from '@/lib/data-room'
import { MonthAxis } from './MonthAxis'

interface HeatRow {
  name: string
  values: readonly number[]
}

interface HeatGridProps {
  rows: readonly HeatRow[]
  /** 每一欄的完整說明，例如「8 月 3 日那週」 */
  weeks: readonly string[]
  months: readonly MonthMark[]
  text: { caption: string, few: string, many: string, unit: string }
}

interface Cell {
  row: number
  week: number
}

/** 單一色相由淡到濃，三個顏色在 globals.css；開根號讓次數少的週也看得出差別 */
const shade = (value: number, max: number): string =>
  value ? `color-mix(in oklab, var(--heat-high) ${Math.round(16 + 84 * Math.sqrt(value / max))}%, var(--heat-low))` : 'var(--heat-none)'

/** 圖下方：左邊是指到的那一格，右邊是深淺對照 */
function HeatKey({ rows, weeks, text, active, max }: HeatGridProps & { active: Cell | null, max: number }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-muted-foreground tabular-nums">
      <p className="flex min-h-6 flex-wrap gap-x-4">
        {active && (
          <>
            <span className="font-medium text-foreground">
              {rows[active.row].values[active.week]}
              {text.unit}
            </span>
            <span>{rows[active.row].name}</span>
            <span>{weeks[active.week]}</span>
          </>
        )}
      </p>
      <p aria-hidden="true" className="flex items-center gap-1">
        <span className="mr-1">{text.few}</span>
        {[0, 1, max / 8, max / 2.5, max].map((value) => (
          <span key={value} className="size-3.5 rounded-xs" style={{ background: shade(value, max) }} />
        ))}
        <span className="ml-1">{text.many}</span>
      </p>
    </div>
  )
}

/** 專案 × 週的提交熱度。本身就是表格，螢幕報讀軟體可以逐格讀出數字 */
export function HeatGrid(props: HeatGridProps) {
  const { rows, weeks, months, text } = props
  const [active, setActive] = useState<Cell | null>(null)
  const max = Math.max(...rows.flatMap(({ values }) => values))

  return (
    <div className="grid gap-3">
      <MonthAxis className="ml-24 sm:ml-32" months={months} span={weeks.length} />
      <table className="w-full table-fixed border-separate border-spacing-[2px]" onPointerLeave={() => setActive(null)}>
        <caption className="sr-only">{text.caption}</caption>
        <colgroup>
          <col className="w-24 sm:w-32" />
        </colgroup>
        <thead className="sr-only">
          <tr>
            <td />
            {weeks.map((week) => <th key={week} scope="col">{week}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, values }, row) => (
            <tr key={name}>
              <th className="truncate pr-3 text-left text-sm font-normal text-muted-foreground" scope="row">{name}</th>
              {values.map((value, week) => (
                <td
                  key={weeks[week]}
                  className="h-7 rounded-xs outline-1 outline-transparent hover:outline-foreground"
                  style={{ background: shade(value, max) }}
                  onPointerEnter={() => setActive({ row, week })}
                >
                  <span className="sr-only">{value}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <HeatKey {...props} active={active} max={max} />
    </div>
  )
}
