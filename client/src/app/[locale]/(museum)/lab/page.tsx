import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { LabConsole } from '@/components/lab/LabConsole'
import { HallHeader } from '@/components/site/HallHeader'
import { pageMetadata } from '@/lib/page-metadata'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations()

  return pageMetadata({ path: '/lab/', title: t('lab.title'), description: t('halls.lab') })
}

export default async function LabPage() {
  const t = await getTranslations('lab')
  const { nav, lab, exhibits } = await getMessages()

  return (
    <div data-hall="lab">
      <HallHeader hall="lab" lead={t('lead')} title={t('title')} />
      <NextIntlClientProvider messages={{ nav, lab, exhibits }}>
        <LabConsole />
      </NextIntlClientProvider>
    </div>
  )
}
