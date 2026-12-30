import { getLocale } from 'next-intl/server'
import { PAGE_DESCRIPTIONS, PAGE_TITLES, type DraftPage } from '@/content/draft-pages'
import { DRAFT_NAMES, type DraftLook } from '@/content/drafts'
import { pageMetadata } from './page-metadata'
import type { Metadata } from 'next'

/** 兩個首頁提案的分頁：標題是「頁名・作品名」 */
export async function draftMetadata(look: DraftLook, page: DraftPage): Promise<Metadata> {
  const locale = await getLocale()

  return pageMetadata({
    path: `/early/${look}/${page}/`,
    title: `${PAGE_TITLES[page][locale]}・${DRAFT_NAMES[look][locale]}`,
    description: PAGE_DESCRIPTIONS[look][page][locale],
  })
}
