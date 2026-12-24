import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface TiltListProps {
  items: readonly { id: string, name: string }[]
  selected: number
  label: string
  /** 清單控制的面板 */
  panelId: string
  onSelect: (index: number) => void
  className?: string
}

const ROW = 3.35
const VISIBLE = 2.6

/** 把距離折回 -n/2 到 n/2，清單才會頭尾相接 */
const wrap = (distance: number, count: number): number =>
  ((distance % count) + count * 1.5) % count - count / 2

const keyStep = (key: string): number => {
  if (key === 'ArrowDown' || key === 'ArrowRight') return 1

  return key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 0
}

interface TiltItemProps {
  id: string
  name: string
  /** 離選到的那一項幾格，正數在下面 */
  distance: number
  panelId: string
  onClick: () => void
}

function TiltItem({ id, name, distance, panelId, onClick }: TiltItemProps) {
  const away = Math.abs(distance)
  const isSelected = away < 0.5

  return (
    <button
      aria-controls={panelId}
      aria-selected={isSelected}
      className="absolute top-1/2 left-0 h-12 w-full cursor-pointer truncate rounded-xl border bg-card px-4 text-left font-medium text-muted-foreground transition-[translate,scale,opacity,background-color,color] duration-600 ease-wheel hover:text-foreground aria-selected:border-hall aria-selected:bg-[color-mix(in_oklab,var(--hall)_32%,var(--card))] aria-selected:text-foreground"
      id={`tab-${id}`}
      role="tab"
      style={{
        translate: `${away * 0.35}rem calc(-50% + ${distance * ROW}rem)`,
        scale: `${1 - away * 0.04}`,
        opacity: away > VISIBLE ? 0 : 1 - away * 0.08,
        pointerEvents: away > VISIBLE ? 'none' : undefined,
      }}
      tabIndex={isSelected ? 0 : -1}
      type="button"
      onClick={onClick}
    >
      {name}
    </button>
  )
}

/** 斜掛的清單：選到的在中間，其他依距離縮小變淡。以分頁標籤的方式操作，上下鍵切換 */
export function TiltList({ items, selected, label, panelId, onSelect, className }: TiltListProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const byKeyboard = useRef(false)

  useEffect(() => {
    if (!byKeyboard.current) return

    byKeyboard.current = false
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
  }, [selected])

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = keyStep(event.key)

    if (!step) return

    event.preventDefault()
    byKeyboard.current = true
    onSelect((selected + step + items.length) % items.length)
  }

  return (
    <div
      ref={listRef}
      aria-label={label}
      aria-orientation="vertical"
      className={cn('relative -rotate-[8deg]', className)}
      role="tablist"
      onKeyDown={onKeyDown}
    >
      {items.map(({ id, name }, i) => (
        <TiltItem
          key={id}
          distance={wrap(i - selected, items.length)}
          id={id}
          name={name}
          panelId={panelId}
          onClick={() => onSelect(i)}
        />
      ))}
    </div>
  )
}
