import { getLocale, getTranslations } from 'next-intl/server'
import { HallHeader } from '@/components/site/HallHeader'
import { Shelves, type ShelfWork } from '@/components/works/Shelves'
import { accession, WORK_KINDS, WORKS } from '@/content/works'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations()

  return pageMetadata({ path: '/works/', title: t('works.title'), description: t('halls.works') })
}

export default async function WorksPage() {
  const t = await getTranslations()
  const locale = await getLocale()
  const works = WORKS.map((work, index): ShelfWork => ({
    slug: work.slug,
    name: work.name,
    accession: accession(work),
    number: index + 1,
    kind: work.kind,
    summary: work.summary[locale],
    playable: work.demo !== undefined,
    image: { id: work.images[0].id, alt: work.images[0].alt[locale] },
    wide: work.wide,
  }))
  const kinds = {
    play: t('works.kinds.play'),
    make: t('works.kinds.make'),
    tool: t('works.kinds.tool'),
  }
  const options = [
    { value: null, label: t('works.all'), count: WORKS.length },
    ...WORK_KINDS.map((kind) => ({
      value: kind,
      label: kinds[kind],
      count: WORKS.filter((work) => work.kind === kind).length,
    })),
  ]

  return (
    <div data-hall="works">
      <HallHeader hall="works" lead={t('works.lead')} title={t('works.title')} />
      <Shelves
        options={options}
        text={{ filter: t('works.filter'), playable: t('home.playable'), kinds }}
        works={works}
      />
    </div>
  )
}
