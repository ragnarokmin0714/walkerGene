interface VersionSwitchProps<T extends string> {
  label: string
  options: readonly { value: T, label: string }[]
  value: T
  onPick: (value: T) => void
  disabled?: boolean
}

/** 上方那一條裡，兩個版本並排的開關；窄的畫面只留選項 */
export function VersionSwitch<T extends string>({ label, options, value, onPick, disabled }: VersionSwitchProps<T>) {
  return (
    <div aria-label={label} className="flex items-center" role="group">
      <span aria-hidden="true" className="mr-2 text-muted-foreground max-lg:hidden">{label}</span>
      {options.map((option) => (
        <button
          key={option.value}
          aria-pressed={option.value === value}
          className="h-7 cursor-pointer border border-input px-2.5 max-sm:px-1.5 whitespace-nowrap text-muted-foreground transition-colors not-first-of-type:border-l-0 hover:text-foreground disabled:cursor-default disabled:opacity-50 aria-pressed:bg-secondary aria-pressed:text-foreground"
          disabled={disabled}
          type="button"
          onClick={() => onPick(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
