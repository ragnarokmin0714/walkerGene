import { ArrowLeft } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { AgentFile } from '@/components/early/AgentFile'
import { BitText } from '@/components/early/BitText'
import { Services } from '@/components/early/Services'
import { CHASER_AGENTS } from '@/content/early'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('chaser')

  return pageMetadata({ path: '/early/chaser/', title: t('title'), description: t('lead') })
}

export default async function ChaserPage() {
  const t = await getTranslations('chaser')

  return (
    <article className="wall grid gap-20 pt-8" data-hall="early">
      <header className="grid gap-6">
        <Link
          className="flex items-center gap-2 justify-self-start py-2 text-muted-foreground hover:text-foreground"
          href="/early"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('back')}
        </Link>
        <div className="dark relative bg-vitrine p-[clamp(1.25rem,5vw,4rem)] text-foreground">
          <BitText word="CHASER" />
          <p className="absolute right-[4%] bottom-[6%] -rotate-12 border-4 border-double border-destructive bg-vitrine/80 px-4 py-1 font-heading text-[clamp(1.25rem,3.5vw,2.75rem)] font-bold text-destructive">
            {t('seal')}
          </p>
        </div>
        <h1 className="text-[clamp(2.25rem,1.4rem+3vw,4rem)]">{t('title')}</h1>
        <p className="max-w-[40rem] text-lg text-muted-foreground">{t('lead')}</p>
      </header>
      <section className="grid gap-x-16 gap-y-6 lg:grid-cols-[14rem_minmax(0,44rem)]">
        <h2 className="text-3xl">{t('historyTitle')}</h2>
        <div className="grid gap-4">
          <p className="text-lg">{t('history')}</p>
          <p className="text-sm text-muted-foreground">{t('historyNote')}</p>
        </div>
      </section>
      <section className="grid gap-x-16 gap-y-6 lg:grid-cols-[14rem_minmax(0,44rem)]">
        <h2 className="text-3xl">{t('serviceTitle')}</h2>
        <Services />
      </section>
      <section className="grid gap-6">
        <h2 className="text-3xl">{t('agentsTitle')}</h2>
        <p className="max-w-[40rem] text-muted-foreground">{t('agentsLead')}</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CHASER_AGENTS.map((agent) => <AgentFile key={agent.code} agent={agent} />)}
        </ul>
      </section>
    </article>
  )
}
