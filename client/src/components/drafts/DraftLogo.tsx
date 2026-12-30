'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Picture } from '@/components/media/Picture'
import type { DraftLook } from '@/content/drafts'
import { Link } from '@/i18n/navigation'

/** 當年自己畫的標誌：六角形、潑墨和字都是原圖，顏色照兩張設計稿各換一套 */
function Logo({ look }: { look: DraftLook }) {
  return <Picture alt="WalkerGene" className="h-auto w-full" id={`draft-logo-${look}`} sizes="14rem" eager />
}

/** 在首頁是大標題；到了其他頁，大標題讓給那一頁的名稱，標誌變成回首頁的連結 */
export function DraftLogo({ look }: { look: DraftLook }) {
  const t = useTranslations('drafts')

  if (useSelectedLayoutSegment() === null) return <h1 className="draft-logo" lang="en"><Logo look={look} /></h1>

  return <Link aria-label={t('home')} className="draft-logo" href={`/early/${look}`}><Logo look={look} /></Link>
}
