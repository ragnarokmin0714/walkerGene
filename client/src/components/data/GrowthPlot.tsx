import { useMemo } from 'react'
import { stackAreas } from '@/lib/stack'
import type { GrowthSeries, Tick } from './GrowthChart'

interface GrowthPlotProps {
  series: readonly GrowthSeries[]
  ticks: readonly Tick[]
  /** 目前選到的週，畫一條垂直線 */
  week: number
  last: number
  onPick: (week: number) => void
}

const areaPath = (top: readonly number[], bottom: readonly number[]): string => {
  const upper = top.map((value, x) => `${x},${-value}`)
  const lower = bottom.map((value, x) => `${x},${-value}`).reverse()

  return `M${upper.join('L')}L${lower.join('L')}Z`
}

const linePath = (top: readonly number[]): string =>
  `M${top.map((value, x) => `${x},${-value}`).join('L')}`

/** 面積圖本體與縱軸；SVG 會拉伸到容器大小，線寬不受影響 */
export function GrowthPlot({ series, ticks, week, last, onPick }: GrowthPlotProps) {
  const layers = useMemo(() => stackAreas(series.map(({ totals }) => totals)), [series])
  const ceiling = ticks[ticks.length - 1].value

  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect()

    onPick(Math.min(last, Math.max(0, Math.round((event.clientX - left) / width * last))))
  }

  return (
    <>
      <div aria-hidden="true" className="relative w-10 text-xs text-muted-foreground">
        {ticks.map(({ value, label }) => (
          <span key={value} className="absolute right-0 translate-y-1/2" style={{ bottom: `${value / ceiling * 100}%` }}>
            {label}
          </span>
        ))}
      </div>
      <div className="relative h-72 cursor-crosshair touch-pan-y" onPointerDown={follow} onPointerMove={follow}>
        <svg
          aria-hidden="true"
          className="size-full overflow-visible"
          preserveAspectRatio="none"
          viewBox={`0 ${-ceiling} ${last} ${ceiling}`}
        >
          {ticks.map(({ value }) => (
            <path key={value} className="stroke-line" d={`M0,${-value}H${last}`} vectorEffect="non-scaling-stroke" />
          ))}
          {series.map(({ name, color }, i) => (
            <g key={name} fill="none" strokeLinejoin="round">
              <path d={areaPath(layers[i].top, layers[i].bottom)} fill={color} fillOpacity="0.32" />
              <path d={linePath(layers[i].top)} stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-foreground/70"
          style={{ left: `${week / last * 100}%` }}
        />
      </div>
    </>
  )
}
