'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { FOOT_PATHS, type DraftPage } from '@/content/draft-pages'
import { FootPrints } from '@/effects/foot-prints'
import { useWhiteVersion } from '@/lib/preferences'
import { LightTrail } from './LightTrail'

/** 五頁共用的背景：光路，或只有一排腳印的白紙。每一頁走不同的路，換頁時從頭走起 */
export function Trail() {
  const page = (useSelectedLayoutSegment() ?? 'home') as DraftPage | 'home'

  return useWhiteVersion() === 'light' ? <LightTrail page={page} /> : <FootPrints key={page} label="" params={FOOT_PATHS[page]} />
}
