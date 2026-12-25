'use client'

import type { WorkKind } from '@/content/types'

export interface KindOption {
  /** null 是「全部」 */
  kind: WorkKind | null
  label: string
  count: number
}

interface KindFilterProps {
  label: string
  options: readonly KindOption[]
  selected: WorkKind | null
  onSelect: (kind: WorkKind | null) => void
}

/** 分類篩選；每個選項都寫出件數，按下去之前就知道會剩幾件 */
export function KindFilter({ label, options, selected, onSelect }: KindFilterProps) {
  return (
    <div aria-label={label} className="flex flex-wrap gap-x-7 gap-y-2" role="group">
      {options.map((option) => (
        <button
          key={option.label}
          aria-pressed={option.kind === selected}
          className="cursor-pointer border-b-2 border-transparent py-2 text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-hall aria-pressed:text-foreground"
          data-slot="filter"
          type="button"
          onClick={() => onSelect(option.kind)}
        >
          {option.label}
          <span className="ml-2 font-heading text-lg font-bold text-hall">{option.count}</span>
        </button>
      ))}
    </div>
  )
}
