import { getTranslations } from 'next-intl/server'
import type { Work } from '@/content/types'
import { accession, WORKS } from '@/content/works'
import { Link } from '@/i18n/navigation'

/** 前後兩件展品；走到底就繞回另一頭 */
export async function Neighbours({ work }: { work: Work }) {
  const t = await getTranslations('work')
  const at = WORKS.indexOf(work)
  const previous = WORKS[(at + WORKS.length - 1) % WORKS.length]
  const next = WORKS[(at + 1) % WORKS.length]

  return (
    <nav aria-label={`${t('previous')} / ${t('next')}`} className="wall mt-24">
      <div className="grid border-t sm:grid-cols-2">
        {([[t('previous'), previous], [t('next'), next]] as const).map(([label, neighbour]) => (
          <Link
            key={label}
            className="group grid gap-1 py-8 sm:last:justify-items-end sm:last:text-right max-sm:first:border-b"
            href={`/works/${neighbour.slug}`}
          >
            <span className="text-sm text-muted-foreground">{label} {accession(neighbour)}</span>
            <span className="font-heading text-2xl font-bold group-hover:text-hall">{neighbour.name}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
