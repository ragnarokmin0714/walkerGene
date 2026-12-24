import { getLocale, getTranslations } from 'next-intl/server'
import type { Work } from '@/content/types'
import { TryOut } from './TryOut'

interface WorkDemoProps {
  work: Work
  demo: NonNullable<Work['demo']>
}

/** 可以直接玩的作品才有這一區 */
export async function WorkDemo({ work, demo }: WorkDemoProps) {
  const t = await getTranslations('work')
  const locale = await getLocale()

  return (
    <section className="grid gap-5 lg:col-span-2" id="try">
      <h2 className="text-3xl">{t('try')}</h2>
      <TryOut
        cover={work.images[0].id}
        text={{
          title: t('tryTitle', { name: work.name }),
          start: t('tryStart'),
          warning: t('tryWarning', { host: new URL(demo.url).host }),
          note: demo.note[locale],
          openTab: t('openTab'),
        }}
        url={demo.url}
      />
    </section>
  )
}
