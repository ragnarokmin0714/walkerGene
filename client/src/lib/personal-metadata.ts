import { getLocale } from 'next-intl/server'
import { PERSONAL_SITE } from '@/content/restorations'
import { pageMetadata } from './page-metadata'
import type { Metadata } from 'next'

/** 還原的個人網站，每一頁的標題是「頁名・網站名」 */
export async function personalMetadata(folder: string, name?: string): Promise<Metadata> {
  const locale = await getLocale()
  const site = PERSONAL_SITE.title[locale]

  return pageMetadata({
    path: `/early/walkergene/${folder}`,
    title: name ? `${name}・${site}` : site,
    description: PERSONAL_SITE.description[locale],
  })
}
