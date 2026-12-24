import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

export interface WheelItem {
  id: string
  icon: LucideIcon
}

interface SectorWheelProps {
  items: readonly WheelItem[]
  /** 累計轉了幾格，可以超過項目數，這樣才會往近的方向轉 */
  turn: number
  onSelect: (index: number) => void
  className?: string
}

const OUTER = 167
const INNER = 99
const ICON_RADIUS = 133
const PROGRESS = 2 * Math.PI * 81
/** 選中的扇形固定停在正右方，指向旁邊的清單 */
const POINTER = 90
/** 項目再多，一圈也只排這麼多格；其餘的在看不到的左半邊換進換出 */
const MAX_SLOTS = 20
const TICKS = Array.from({ length: 120 }, (_, i) => i * 3)

const point = (radius: number, degrees: number): string => {
  const angle = degrees * Math.PI / 180

  return `${(radius * Math.sin(angle)).toFixed(2)} ${(-radius * Math.cos(angle)).toFixed(2)}`
}

/** 一個扇形的外框，中線朝上；兩側各留 0.6 度的縫 */
function sectorPath(step: number): string {
  const half = step / 2 - 0.6

  return `M${point(OUTER, -half)}A${OUTER} ${OUTER} 0 0 1 ${point(OUTER, half)}` +
    `L${point(INNER, half)}A${INNER} ${INNER} 0 0 0 ${point(INNER, -half)}Z`
}

/** 外圈刻度；靠近指針的幾根變長變亮，並輪流起伏 */
function TickRing() {
  return TICKS.map((degrees) => {
    const heat = Math.max(0, 1 - Math.abs(degrees - POINTER) / 34)
    const length = (degrees % 30 ? 5 : 9) + heat * 5

    return (
      <g key={degrees} transform={`rotate(${degrees}) translate(0 -179)`}>
        <line
          className={cn(heat > 0.05 ? 'stroke-hall' : 'stroke-input', heat > 0 && 'animate-tick')}
          strokeWidth="1.4"
          style={{ animationDelay: `${degrees * -0.05}s`, opacity: 0.35 + heat * 0.65 }}
          y2={-length}
        />
      </g>
    )
  })
}

interface SectorProps {
  icon: LucideIcon
  path: string
  /** 整個輪盤轉到幾度，圖示要反轉回來才會是正的 */
  angle: number
  /** 這一格在輪盤上的角度 */
  offset: number
  isSelected: boolean
  onClick: () => void
}

/** 輪盤上的一格 */
function Sector({ icon: Icon, path, angle, offset, isSelected, onClick }: SectorProps) {
  return (
    <g
      className="group cursor-pointer"
      data-selected={isSelected}
      transform={`rotate(${offset})`}
      onClick={onClick}
    >
      <path
        className="fill-secondary stroke-vitrine transition-[fill] group-hover:fill-muted-foreground/40"
        d={path}
        strokeWidth="5"
      />
      <path
        className="fill-hall/60 stroke-hall opacity-0 transition-opacity duration-300 group-data-[selected=true]:opacity-100"
        d={path}
        strokeWidth="1.5"
      />
      <g transform={`translate(0 ${-ICON_RADIUS})`}>
        <g className="transition-[rotate] duration-600 ease-wheel" style={{ rotate: `${-angle - offset}deg` }}>
          <Icon
            className="text-muted-foreground group-data-[selected=true]:text-foreground"
            height="24"
            width="24"
            x="-12"
            y="-12"
          />
        </g>
      </g>
    </g>
  )
}

/**
 * 扇形輪盤：每一格是一個項目，選到的那一格轉到右邊的指針。版面上只露出右半邊。
 * 鍵盤操作由旁邊的清單負責。
 */
export function SectorWheel({ items, turn, onSelect, className }: SectorWheelProps) {
  const slots = Math.min(MAX_SLOTS, items.length)
  const step = 360 / slots
  const angle = POINTER - turn * step
  const indexAt = (place: number) => (place % items.length + items.length) % items.length
  const selected = indexAt(turn)
  const sector = sectorPath(step)
  /** 指針前後各半圈；項目不滿一圈時就是全部 */
  const places = Array.from({ length: slots }, (_, i) => turn - Math.floor(slots / 2) + i)

  return (
    <svg aria-hidden="true" className={cn('overflow-visible', className)} viewBox="-200 -200 400 400">
      <g fill="none"><TickRing /></g>
      <circle className="fill-card stroke-line" r="172" />
      <g className="transition-[rotate] duration-600 ease-wheel" style={{ rotate: `${angle}deg` }}>
        {places.map((place) => {
          const { id, icon } = items[indexAt(place)]

          return (
            <Sector
              key={id}
              angle={angle}
              icon={icon}
              isSelected={place === turn}
              offset={place * step}
              path={sector}
              onClick={() => onSelect(indexAt(place))}
            />
          )
        })}
      </g>
      <circle className="fill-vitrine stroke-line" r="97" />
      <circle className="fill-none stroke-secondary" r="81" strokeWidth="4.5" />
      <circle
        className="fill-none stroke-hall transition-[stroke-dasharray] duration-600 ease-wheel"
        r="81"
        strokeDasharray={`${(selected + 1) / items.length * PROGRESS} ${PROGRESS}`}
        strokeLinecap="round"
        strokeWidth="4.5"
        transform="rotate(-90)"
      />
      {/* 輪盤只露出右半邊，數字也往右移 */}
      <text className="fill-foreground font-heading text-[2.6rem] font-bold" x="8" y="14">
        {selected + 1}
        <tspan className="fill-muted-foreground text-[1.5rem]">/{items.length}</tspan>
      </text>
    </svg>
  )
}
