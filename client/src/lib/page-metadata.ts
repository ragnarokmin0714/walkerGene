import { getLocale, getTranslations } from 'next-intl/server'
import { routing } from '@/i18n/routing'
import { asset } from './base-path'
import { findMedia, mediaUrl } from './media'
import { SITE_URL } from './site-url'
import type { Metadata } from 'next'

interface PageInfo {
  /** 不含語系前綴，前後都有斜線 */
  path: string
  /** 沒給就用網站名稱 */
  title?: string
  description: string
  /** 分享時的預覽圖（media.json 的 id）；沒給就用入口的畫面 */
  image?: string
}

const SHARE_IMAGE = { url: '/share.jpg', width: 1200, height: 630 }

const absolute = (path: string): string => new URL(asset(path), SITE_URL).href

/** 某一頁在每種語言的網址；分不出語言的搜尋引擎用預設語言 */
export const languageUrls = (path: string): Record<string, string> => ({
  ...Object.fromEntries(routing.locales.map((locale) => [locale, absolute(`/${locale}${path}`)])),
  'x-default': absolute(`/${routing.defaultLocale}${path}`),
})

/** 分享預覽圖：作品頁用自己的截圖 */
function shareImage(id?: string) {
  if (!id) return { ...SHARE_IMAGE, url: absolute(SHARE_IMAGE.url) }

  const { width, height, widths = [] } = findMedia(id)
  const largest = widths[widths.length - 1]

  return {
    url: new URL(mediaUrl(`${id}-${largest}.webp`), SITE_URL).href,
    width: largest,
    height: Math.round(height * largest / width),
  }
}

/** 每一頁的標題與說明；設定了正式網址時，再加上語言版本與分享預覽 */
export async function pageMetadata({ path, title, description, image }: PageInfo): Promise<Metadata> {
  const basic = { ...(title && { title }), description }

  if (!SITE_URL) return basic

  const locale = await getLocale()
  const t = await getTranslations('site')
  const url = absolute(`/${locale}${path}`)

  return {
    ...basic,
    alternates: { canonical: url, languages: languageUrls(path) },
    openGraph: {
      type: 'website',
      siteName: t('name'),
      locale: locale.replace('-', '_'),
      url,
      title: title ?? t('name'),
      description,
      images: [shareImage(image)],
    },
    twitter: { card: 'summary_large_image' },
  }
}
