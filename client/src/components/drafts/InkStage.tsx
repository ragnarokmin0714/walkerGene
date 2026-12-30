'use client'

import type { DraftPhoto } from '@/lib/draft-photo'
import { InkSheet, useInk } from './InkSheet'

/** 最新作品的大圖：沒有人點的時候自己一張一張換 */
export function InkStage({ photos }: { photos: readonly DraftPhoto[] }) {
  return <InkSheet every={9} photos={photos} {...useInk()} />
}
