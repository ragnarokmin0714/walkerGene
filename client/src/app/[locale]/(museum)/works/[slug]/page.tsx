import { ArrowLeft } from 'lucide-react'
import { notFound } from 'next/navigation'
import { getLocale, getTranslations } from 'next-intl/server'
import { Neighbours } from '@/components/works/Neighbours'
import { WorkAside } from '@/components/works/WorkAside'
import { WorkDemo } from '@/components/works/WorkDemo'
import { WorkImages } from '@/components/works/WorkImages'
import { findWork, WORKS } from '@/content/works'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

type Props = PageProps<'/[locale]/works/[slug]'>

export const dynamicParams = false

export const generateStaticParams = () => WORKS.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = findWork((await params).slug)

  if (!work) return {}

  return pageMetadata({
    path: `/works/${work.slug}/`,
    title: work.name,
    description: work.summary[await getLocale()],
    image: work.images[0].id,
  })
}

export default async function WorkPage({ params }: Props) {
  const work = findWork((await params).slug)

  if (!work) notFound()

  const t = await getTranslations('work')
  const locale = await getLocale()
  const [cover, ...others] = work.images

  return (
    <div data-hall="works" data-tint={WORKS.indexOf(work) + 1}>
      <article className="wall grid gap-x-16 gap-y-12 pt-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <header className="grid gap-4 lg:col-span-2">
          <Link
            className="flex items-center gap-2 justify-self-start py-2 text-muted-foreground hover:text-foreground"
            href="/works"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t('back')}
          </Link>
          <h1 className="text-[clamp(2.5rem,1.6rem+3vw,4.25rem)]">{work.name}</h1>
          <p className="max-w-[44rem] text-xl">{work.summary[locale]}</p>
        </header>
        <div className="grid content-start gap-12">
          <WorkImages images={[cover]} eager />
          <div className="grid max-w-[44rem] gap-5 text-lg">
            {work.story[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <WorkImages images={others} />
        </div>
        <WorkAside work={work} />
        {work.demo && <WorkDemo demo={work.demo} work={work} />}
      </article>
      <Neighbours work={work} />
    </div>
  )
}
