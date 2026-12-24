import { asset } from '@/lib/base-path'
import { SITE_URL } from '@/lib/site-url'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: SITE_URL && new URL(asset('/sitemap.xml'), SITE_URL).href,
  }
}
