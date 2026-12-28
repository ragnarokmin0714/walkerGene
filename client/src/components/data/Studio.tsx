'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { HexMark } from '@/components/site/HexMark'
import { WireRing } from '@/effects/wire-ring'
import { planStudio, STUDIO_WIDTH, studioRing } from '@/lib/studio'
import { PixelRoom, type StudioRoom } from './PixelRoom'

interface StudioProps {
  rooms: readonly StudioRoom[]
  /** 最近一週所有專案的提交數 */
  latest: number
  text: { unit: string, latest: string, ring: string }
}

const percent = (part: number, whole: number) => `${part / whole * 100}%`

/**
 * 捲到工作室時才開始擺家具。一開始就看得到，或瀏覽器沒有執行程式時，
 * 直接顯示擺好的樣子。
 */
function useArrival() {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'waiting' | 'arrived'>('arrived')

  useEffect(() => {
    const element = ref.current

    if (!element) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      setState(entry.isIntersecting ? 'arrived' : 'waiting')
      if (entry.isIntersecting) observer.disconnect()
    }, { threshold: 0.2 })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, state }
}

/** 工作室：每個專案一間像素房間，接線通到中央的刻度環。窄螢幕只排房間 */
export function Studio({ rooms, latest, text }: StudioProps) {
  const { ref, state } = useArrival()
  const plan = useMemo(() => planStudio(rooms.length), [rooms.length])
  const ring = useMemo(() => studioRing(plan, rooms), [plan, rooms])
  const { height, center, spots } = plan

  return (
    <div
      ref={ref}
      className="studio dark relative grid text-foreground grid-cols-2 gap-3 sm:grid-cols-3 lg:block lg:aspect-(--plan)"
      data-state={state}
      style={{ '--plan': `${STUDIO_WIDTH} / ${height}` } as React.CSSProperties}
    >
      <WireRing
        className="absolute inset-0 mask-[linear-gradient(to_bottom,transparent,#000_11%)] max-lg:hidden"
        label={text.ring}
        params={ring}
      />
      <div
        className="absolute grid -translate-1/2 justify-items-center text-center max-lg:hidden"
        style={{ left: percent(center.x, STUDIO_WIDTH), top: percent(center.y, height) }}
      >
        <HexMark className="mb-3 h-12" />
        <p className="text-5xl leading-none font-semibold tabular-nums">{latest}</p>
        <p className="mt-2 text-sm text-muted-foreground">{text.latest}</p>
      </div>
      {rooms.map((room, i) => (
        <PixelRoom
          key={room.slug}
          className="lg:absolute lg:top-(--y) lg:left-(--x) lg:h-(--h) lg:w-(--w)"
          room={room}
          style={{
            '--order': i,
            '--x': percent(spots[i].x, STUDIO_WIDTH),
            '--y': percent(spots[i].y, height),
            '--w': percent(spots[i].width, STUDIO_WIDTH),
            '--h': percent(spots[i].height, height),
          } as React.CSSProperties}
          unit={text.unit}
        />
      ))}
    </div>
  )
}
