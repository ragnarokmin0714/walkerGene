import { getTranslations } from 'next-intl/server'
import { Ancestor } from '@/components/early/Ancestor'
import { HallHeader } from '@/components/site/HallHeader'
import { EARLY_WORKS } from '@/content/early'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations()

  return pageMetadata({ path: '/early/', title: t('early.title'), description: t('halls.early') })
}

export default async function EarlyPage() {
  const t = await getTranslations('early')

  return (
    <div data-hall="early">
      <HallHeader hall="early" lead={t('lead')} title={t('title')} />
      <ol className="wall pt-6 *:ml-4">
        {EARLY_WORKS.map((work) => <Ancestor key={work.id} work={work} />)}
      </ol>
    </div>
  )
}
