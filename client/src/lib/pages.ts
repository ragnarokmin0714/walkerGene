import { DRAFT_PAGES } from '../content/draft-pages'
import { WORKS } from '../content/works'
import { HALLS } from './halls'

/** 每種語言都有的頁面（不含語系前綴）；sitemap 與瀏覽器測試共用這份清單 */
export const PAGE_PATHS: readonly string[] = [
  '/',
  ...HALLS.map((hall) => `/${hall}/`),
  ...WORKS.map(({ slug }) => `/works/${slug}/`),
  '/early/walkergene/',
  '/early/walkergene/gallery/',
  '/early/walkergene/travel/',
  '/early/walkergene/login/',
  ...['red', 'white'].flatMap((look) => ['', ...DRAFT_PAGES].map((page) => `/early/${look}/${page && `${page}/`}`)),
  '/early/chaser/',
]
