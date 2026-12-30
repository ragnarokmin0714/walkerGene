'use client'

import type { DraftPhoto } from '@/lib/draft-photo'
import { InkSheet, useInk } from './InkSheet'

interface InkStageProps {
  photos: readonly DraftPhoto[]
  stories: readonly string[]
}

/** 最新作品的大圖：沒有人點的時候自己一張一張換 */
export function InkStage(props: InkStageProps) {
  return <InkSheet every={9} {...props} {...useInk()} />
}
