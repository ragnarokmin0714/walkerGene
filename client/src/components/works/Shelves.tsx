'use client'

import { useState } from 'react'
import { FilterBar, type FilterOption } from '@/components/site/FilterBar'
import type { WorkKind } from '@/content/types'
import { Link } from '@/i18n/navigation'
import { useMotion } from '@/lib/preferences'
import { withTransition } from '@/lib/transition'
import { cn } from '@/lib/utils'
import { Frame } from './Frame'

export interface ShelfWork {
  slug: string
  name: string
  accession: string
  /** 館藏編號，從 1 開始；彩色的外觀用它決定這件作品的顏色 */
  number: number
  kind: WorkKind
  summary: string
  playable: boolean
  image: { id: string, alt: string }
  /** 佔展架的一半；其餘佔四分之一 */
  wide: boolean
}

interface ShelvesProps {
  works: readonly ShelfWork[]
  options: readonly FilterOption<WorkKind>[]
  text: { filter: string, playable: string, kinds: Record<WorkKind, string> }
}

const SHELF_UNITS = 4
/** 補滿最後一層剩下的空位，讓層板連到底；手機上每層只有兩格，不需要 */
const FILLERS = ['', 'lg:col-span-1', 'lg:col-span-2', 'lg:col-span-3']

const fillerClass = (works: readonly ShelfWork[]): string => {
  const units = works.reduce((total, { wide }) => total + (wide ? 2 : 1), 0)

  return FILLERS[(SHELF_UNITS - units % SHELF_UNITS) % SHELF_UNITS]
}

function ShelfItem({ work, index, text }: { work: ShelfWork, index: number, text: ShelvesProps['text'] }) {
  const { slug, name, accession, number, kind, summary, playable, image, wide } = work

  return (
    <li
      className={cn('group relative row-span-2 grid grid-rows-subgrid gap-0', wide && 'col-span-2')}
      data-slot="shelf-item"
      data-tint={number}
      style={{ viewTransitionName: `work-${slug}` }}
    >
      <div className="flex items-end border-b-8 border-ledge px-[6%] pt-8" data-slot="shelf-ledge">
        <Frame
          eager={index < 2}
          image={image}
          sizes={wide ? '(min-width: 64rem) 42rem, 92vw' : '(min-width: 64rem) 21rem, 46vw'}
          turn={index % 2 === 0 ? 'left' : 'right'}
        />
      </div>
      <div className="grid content-start gap-1 px-[6%] pt-4 pb-10">
        <p className="text-sm text-muted-foreground">
          <span className="font-heading text-base font-bold" data-slot="accession">{accession}</span>
          <span className="ml-3">{text.kinds[kind]}</span>
        </p>
        <h2 className="text-2xl">
          <Link className="group-hover:text-hall after:absolute after:inset-0" href={`/works/${slug}`}>
            {name}
          </Link>
        </h2>
        <p className={cn('max-w-[26rem]', !wide && 'max-sm:text-sm')}>{summary}</p>
        {playable && <p className="text-sm text-lab">▶ {text.playable}</p>}
      </div>
    </li>
  )
}

/** 作品廳的展架：一層一層的畫框，篩選時留下來的作品會滑到新位置 */
export function Shelves({ works, options, text }: ShelvesProps) {
  const motion = useMotion()
  const [selected, setSelected] = useState<WorkKind | null>(null)
  const shown = selected ? works.filter((work) => work.kind === selected) : works
  const filler = fillerClass(shown)

  return (
    <section className="wall grid gap-4 overflow-x-clip">
      <FilterBar
        label={text.filter}
        options={options}
        selected={selected}
        onSelect={(kind) => withTransition(motion, () => setSelected(kind))}
      />
      <ul className="grid grid-cols-2 lg:grid-cols-4" data-slot="shelf">
        {shown.map((work, index) => (
          <ShelfItem key={work.slug} index={index} text={text} work={work} />
        ))}
        {filler && (
          <li
            aria-hidden="true"
            className={cn('row-span-2 grid grid-rows-subgrid gap-0 max-lg:hidden', filler)}
            data-slot="shelf-filler"
          >
            <div className="border-b-8 border-ledge" />
          </li>
        )}
      </ul>
    </section>
  )
}
