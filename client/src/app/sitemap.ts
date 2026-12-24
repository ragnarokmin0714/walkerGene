import { routing } from '@/i18n/routing'
import { languageUrls } from '@/lib/page-metadata'
import { PAGE_PATHS } from '@/lib/pages'
import { SITE_URL } from '@/lib/site-url'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

/** 沒有設定 SITE_URL 時是空的，因為 sitemap 只能寫完整網址 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return []

  return PAGE_PATHS.flatMap((path) => {
    const languages = languageUrls(path)

    return routing.locales.map((locale) => ({ url: languages[locale], alternates: { languages } }))
  })
}
