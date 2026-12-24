import { HEXAGONS, HEXAGON_VIEWBOX, hexagonPoints } from '@/lib/halls'

/** 站標：舊標誌上的四個六角形，各用一個展區的顏色 */
export function HexMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox={HEXAGON_VIEWBOX}>
      {HEXAGONS.map(({ hall, x, y }) => (
        <polygon key={hall} fill={`var(--${hall})`} points={hexagonPoints(x, y, 1.4)} />
      ))}
    </svg>
  )
}
