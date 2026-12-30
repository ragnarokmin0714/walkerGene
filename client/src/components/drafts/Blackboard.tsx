'use client'

import { useMemo } from 'react'
import { ChalkPhoto } from '@/effects/chalk-photo'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'
import { Slate } from './Slate'

/** 黑板上的一張照片：先用粉筆描，再上顏色 */
function BoardPhoto({ photo, order }: { photo: DraftPhoto, order: number }) {
  const params = useMemo(() => ({ picture: photo, delay: order * 0.35, seed: order + 3 }), [photo, order])

  return (
    <figure className="board-photo" data-lock={`NO.${order + 1}`}>
      <DraftImage alt={photo.alt} photo={photo} />
      <div aria-hidden="true"><ChalkPhoto label="" params={params} /></div>
      <figcaption aria-hidden="true">{photo.alt}</figcaption>
    </figure>
  )
}

/** 日常：貼著照片的黑板 */
export function Blackboard({ photos, children }: { photos: readonly DraftPhoto[], children: React.ReactNode }) {
  return (
    <Slate>
      <div className="board-photos">
        {photos.map((photo, i) => <BoardPhoto key={photo.id} order={i} photo={photo} />)}
      </div>
      {children}
    </Slate>
  )
}
