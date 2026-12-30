'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { OrbitGlobe } from '@/effects/orbit-globe'
import type { OrbitGlobeParams } from '@/effects/orbit-globe/types'
import { useRouter } from '@/i18n/navigation'
import { useTheme } from '@/lib/preferences'
import type { Theme } from '@/lib/themes'
import { Collection } from './Collection'

/** 只有論文稿用得到，選了才下載 */
const PaperWheel = dynamic(() => import('@/effects/paper-wheel').then((module) => module.PaperWheel), { ssr: false })

/** 兩種諜報螢幕用 CSS 濾鏡把整顆球轉成青色；警示色要先反推回去，轉完才會是紅的 */
const ALARMS: Partial<Record<Theme, string>> = { intercept: '#9687ff', satellite: '#3c6eff' }

export interface EntranceWork {
  slug: string
  name: string
  medium: string
  notes: readonly [string, string]
  playable: boolean
  /** 這件作品在球上亮起警示時顯示的字 */
  alert: string
}

export interface EntranceProps {
  works: readonly EntranceWork[]
  text: { collection: string, playable: string, globe: string, hint: string }
  children: React.ReactNode
}

/**
 * 入口：左邊是館藏清單，右邊是軌道球，互相對應。
 * 手機上改成一欄，順序是說明、球、清單。
 */
export function Entrance({ works, text, children }: EntranceProps) {
  const router = useRouter()
  const theme = useTheme()
  const alarm = ALARMS[theme]
  const [focus, setFocus] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const params = useMemo<OrbitGlobeParams>(() => ({
    hubs: works.map(({ slug, name, playable }) => ({ id: slug, label: name, filled: playable })),
    notes: works.flatMap((work) => work.notes),
    describeAlert: (hub) => works[hub].alert,
    filledMark: '▶',
    palette: alarm ? { alarm } : undefined,
    focus,
    onSelect: (slug) => router.push(`/works/${slug}`),
    onHover: setHovered,
  }), [works, alarm, focus, router])
  const wheel = useMemo(() => ({ whole: true, lines: 0, words: works.flatMap(({ name, notes }) => [name, ...notes]) }), [works])

  return (
    <div className="grid lg:min-h-[calc(100svh-9rem-var(--status)-var(--strip))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" data-slot="entrance">
      <div className="max-lg:contents lg:wall-start lg:flex lg:flex-col lg:justify-center lg:gap-10 lg:py-10 lg:pr-[clamp(1.5rem,3vw,3.5rem)]">
        <div className="grid gap-5 max-lg:wall max-lg:py-10" data-slot="entrance-intro">{children}</div>
        <section aria-label={text.collection} className="max-lg:wall max-lg:order-last max-lg:py-10" data-slot="entrance-collection">
          <Collection hovered={hovered} playable={text.playable} works={works} onFocusChange={setFocus} />
        </section>
      </div>
      <figure className="relative bg-vitrine" data-slot="globe">
        {theme === 'thesis' && (
          <div aria-hidden="true" className="absolute inset-0">
            <PaperWheel label="" params={wheel} />
          </div>
        )}
        <OrbitGlobe
          className="touch-pan-y max-lg:aspect-square max-lg:h-auto lg:absolute lg:inset-0"
          label={text.globe}
          params={params}
        />
        <figcaption className="pointer-events-none px-5 pb-4 text-sm text-[#94a4a5] max-lg:text-center lg:absolute lg:bottom-0 lg:left-0">
          {text.hint}
        </figcaption>
      </figure>
    </div>
  )
}
