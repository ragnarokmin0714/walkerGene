'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { PAGE_TRAILS, type DraftPage } from '@/content/draft-pages'
import { FOOT_PATH } from '@/content/drafts'
import { FootPrints } from '@/effects/foot-prints'

/** 每一頁走不同的路；換頁時從頭走起 */
export function Trail() {
  const page = useSelectedLayoutSegment() as DraftPage | null

  return <FootPrints key={page} label="" params={page ? PAGE_TRAILS[page] : FOOT_PATH} />
}
