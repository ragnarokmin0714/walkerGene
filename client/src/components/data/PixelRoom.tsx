import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export interface StudioRoom {
  slug: string
  name: string
  /** 每週提交數，舊的在前，每台螢幕顯示四週 */
  weeks: readonly number[]
  /** 最近一週有提交 */
  live: boolean
  /** 這段時間完全沒有提交 */
  idle: boolean
  total: number
  status: string
}

interface PixelRoomProps {
  room: StudioRoom
  /** 總數下面的說明，例如「近 12 週」 */
  unit: string
  className?: string
  style?: React.CSSProperties
}

const BARS_PER_SCREEN = 4
const MONITORS = [6, 54, 102]
/** 長條的高度以兩個像素為一階，最高九階 */
const STEP = 2
const FULL_STEPS = 9
const FLOOR = 28

function Screen({ x, values, max, current }: { x: number, values: readonly number[], max: number, current: boolean }) {
  return (
    <>
      <rect fill="#2b323a" height="28" width="40" x={x} y="4" />
      <rect fill="#0d1115" height="22" width="34" x={x + 3} y="7" />
      {values.map((value, i) => {
        const height = value ? Math.max(1, Math.round(value / max * FULL_STEPS)) * STEP : 1
        const left = x + 6 + i * 7.5
        const isLatest = current && i === values.length - 1

        return (
          <rect
            key={left}
            className={cn('room-bar', value ? 'fill-(--lamp)' : 'fill-[#2b323a]', isLatest && 'room-cursor')}
            height={height}
            width="5.5"
            x={left}
            y={FLOOR - height}
          />
        )
      })}
      <rect fill="#232a31" height="5" width="8" x={x + 16} y="32" />
    </>
  )
}

/** 三台螢幕、一張桌子、一把椅子 */
function Desk({ weeks, live }: Pick<StudioRoom, 'weeks' | 'live'>) {
  const max = Math.max(...weeks, 1)

  return (
    <svg aria-hidden="true" className="room-desk block w-full" shapeRendering="crispEdges" viewBox="0 0 152 104">
      {MONITORS.map((x, screen) => (
        <Screen
          key={x}
          current={live && screen === MONITORS.length - 1}
          max={max}
          values={weeks.slice(screen * BARS_PER_SCREEN, (screen + 1) * BARS_PER_SCREEN)}
          x={x}
        />
      ))}
      <rect fill="#343c45" height="6" width="152" y="36" />
      <rect fill="#29303a" height="8" width="152" y="42" />
      <rect fill="#20262c" height="22" width="144" x="4" y="50" />
      <rect fill="#2d3a4c" height="2" width="40" x="16" y="57" />
      <rect fill="#2d343c" height="2" width="40" x="96" y="57" />
      <rect fill="#20262c" height="10" width="6" x="6" y="72" />
      <rect fill="#20262c" height="10" width="6" x="140" y="72" />
      <path d="M62 80h28v6h-4v8h-5v4h-10v-4h-5v-8h-4z" fill="#252c33" />
    </svg>
  )
}

/** 像素房間：一個專案一間，點進去是那件作品的頁面 */
export function PixelRoom({ room, unit, className, style }: PixelRoomProps) {
  const { slug, name, weeks, live, total, status } = room

  return (
    <Link
      className={cn(
        'room pixel-frame @container block transition-colors hover:text-hall',
        live ? 'pixel-glow [--lamp:var(--hall)]' : '[--lamp:#55707f]',
        className,
      )}
      href={`/works/${slug}`}
      style={style}
    >
      <span className="room-floor flex size-full flex-col-reverse justify-between gap-2 p-3">
        <span className="flex flex-wrap items-center justify-between gap-x-2 text-sm leading-snug">
          <span className="font-semibold">{name}</span>
          <span className={live ? 'text-hall' : 'text-muted-foreground'}>{status}</span>
        </span>
        <span className="grid items-center gap-x-4 @[13rem]:grid-cols-[57%_1fr]">
          <Desk live={live} weeks={weeks} />
          <span className="hidden text-sm leading-tight text-muted-foreground @[13rem]:block">
            <span className="block text-3xl font-semibold text-foreground tabular-nums">{total}</span>
            {unit}
          </span>
        </span>
      </span>
    </Link>
  )
}
