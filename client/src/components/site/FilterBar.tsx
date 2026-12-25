export interface FilterOption<T extends string> {
  /** null 是「全部」 */
  value: T | null
  label: string
  count: number
}

interface FilterBarProps<T extends string> {
  label: string
  options: readonly FilterOption<T>[]
  selected: T | null
  onSelect: (value: T | null) => void
}

/** 分類篩選；每個選項都寫出件數，按下去之前就知道會剩幾件 */
export function FilterBar<T extends string>({ label, options, selected, onSelect }: FilterBarProps<T>) {
  return (
    <div aria-label={label} className="flex flex-wrap gap-x-7 gap-y-2" role="group">
      {options.map(({ value, label: name, count }) => (
        <button
          key={name}
          aria-pressed={value === selected}
          className="cursor-pointer border-b-2 border-transparent py-2 text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-hall aria-pressed:text-foreground"
          data-slot="filter"
          type="button"
          onClick={() => onSelect(value)}
        >
          {name}
          <span className="ml-2 font-heading text-lg font-bold text-hall">{count}</span>
        </button>
      ))}
    </div>
  )
}
