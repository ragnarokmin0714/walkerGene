'use client'

import { Link } from '@/i18n/navigation'
import type { EntranceWork } from './Entrance'

interface CollectionProps {
  works: readonly EntranceWork[]
  /** 球上被指到的那一件，清單跟著亮起來 */
  hovered: string | null
  playable: string
  onFocusChange: (slug: string | null) => void
}

/** 館藏清單；指到哪一件，軌道球就轉到哪一件 */
export function Collection({ works, hovered, playable, onFocusChange }: CollectionProps) {
  return (
    <ol className="border-t" data-slot="collection">
      {works.map((work, index) => (
        <li key={work.slug} className="border-b" data-tint={index + 1}>
          <Link
            className="group flex items-baseline gap-4 py-2 transition-colors hover:text-lab focus-visible:text-lab data-[hot=true]:text-lab"
            data-hot={hovered === work.slug}
            href={`/works/${work.slug}`}
            onBlur={() => onFocusChange(null)}
            onFocus={() => onFocusChange(work.slug)}
            onPointerEnter={() => onFocusChange(work.slug)}
            onPointerLeave={() => onFocusChange(null)}
          >
            <span className="w-6 font-heading text-lg text-muted-foreground group-hover:text-current">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="text-lg font-medium">{work.name}</span>
            {work.playable && <span className="text-sm text-lab">▶ {playable}</span>}
            <span className="ml-auto truncate text-sm text-muted-foreground max-sm:hidden">
              {work.medium}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
