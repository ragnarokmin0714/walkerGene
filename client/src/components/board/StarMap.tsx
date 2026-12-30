'use client'

import { useMemo, useState } from 'react'
import { CommitMap } from '@/effects/commit-map'
import type { CommitGroup, CommitMapParams } from '@/effects/commit-map/types'
import { Link, useRouter } from '@/i18n/navigation'

export interface StarMapProps {
  stars: readonly (CommitGroup & { slug: string, count: string })[]
  weeks: readonly string[]
  text: { map: string, legend: string }
}

/** 館藏星圖和它的圖例；指到圖例的哪一件，鏡頭就拉近那一團 */
export function StarMap({ stars, weeks, text }: StarMapProps) {
  const router = useRouter()
  const [focus, setFocus] = useState<number | null>(null)
  const params = useMemo<CommitMapParams>(() => ({
    groups: stars,
    weeks,
    hub: 'WALKERGENE',
    focus,
    onSelect: (index) => router.push(`/works/${stars[index].slug}`),
  }), [stars, weeks, focus, router])

  return (
    <div className="star-map">
      <CommitMap className="touch-pan-y" label={text.map} params={params} />
      <ul aria-label={text.legend} className="star-legend">
        {stars.map(({ slug, name, count }, index) => (
          <li key={slug} data-tint={index + 1}>
            <Link
              data-hot={focus === index}
              href={`/works/${slug}`}
              onBlur={() => setFocus(null)}
              onFocus={() => setFocus(index)}
              onPointerEnter={() => setFocus(index)}
              onPointerLeave={() => setFocus(null)}
            >
              <span>{name}</span>
              <span>{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
