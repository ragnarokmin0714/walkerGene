'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { FOOT_PATHS, type DraftPage } from '@/content/draft-pages'
import { FootPrints } from '@/effects/foot-prints'

/** 每一頁走不同的路；換頁時從頭走起 */
export function Trail() {
  const page = (useSelectedLayoutSegment() ?? 'home') as DraftPage | 'home'

  return <FootPrints key={page} label="" params={FOOT_PATHS[page]} />
}
