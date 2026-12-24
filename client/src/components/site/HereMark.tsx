import { HEXAGONS, HEXAGON_VIEWBOX, hexagonPoints, type Hall } from '@/lib/halls'

/** 「你在這裡」：平面圖縮小版，只有目前的展區填滿 */
export function HereMark({ hall, className }: { hall: Hall, className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox={HEXAGON_VIEWBOX}>
      {HEXAGONS.map((hexagon) => (
        <polygon
          key={hexagon.hall}
          className={hexagon.hall === hall ? 'fill-hall' : 'fill-none stroke-input stroke-1'}
          points={hexagonPoints(hexagon.x, hexagon.y, 1.4)}
        />
      ))}
    </svg>
  )
}
