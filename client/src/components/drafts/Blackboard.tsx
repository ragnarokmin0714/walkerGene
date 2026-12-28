'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { ChalkBoard } from '@/effects/chalk-board'
import type { ChalkTool } from '@/effects/chalk-board/types'
import { ChalkPhoto } from '@/effects/chalk-photo'
import type { DraftPhoto } from '@/lib/draft-photo'
import { DraftImage } from './DraftImage'

const TOOLS = ['white', 'yellow', 'pink', 'eraser'] as const satisfies readonly ChalkTool[]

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

/** 粉筆溝裡的三支粉筆、板擦，和一塊抹布 */
function Tray({ tool, onPick, onWipe }: { tool: ChalkTool | null, onPick: (tool: ChalkTool) => void, onWipe: () => void }) {
  const t = useTranslations('drafts.red')

  return (
    <div aria-label={t('tray')} className="board-tray" role="group">
      {TOOLS.map((item) => (
        <button
          key={item}
          aria-label={t(`tools.${item}`)}
          aria-pressed={item === tool}
          className="board-tool"
          data-tool={item}
          title={t(`tools.${item}`)}
          type="button"
          onClick={() => onPick(item)}
        />
      ))}
      <button className="board-wipe" type="button" onClick={onWipe}>{t('wipe')}</button>
      <p>{t(tool ? 'putBack' : 'pickUp')}</p>
    </div>
  )
}

/** 日常：一塊真的可以寫的黑板。再按一次手上的粉筆就是放回去 */
export function Blackboard({ photos, children }: { photos: readonly DraftPhoto[], children: React.ReactNode }) {
  const [tool, setTool] = useState<ChalkTool | null>(null)
  const [wipes, setWipes] = useState(0)
  const params = useMemo(() => ({ tool, wipes }), [tool, wipes])

  return (
    <div className="board">
      <div className="board-slate">
        <div className="board-photos">
          {photos.map((photo, i) => <BoardPhoto key={photo.id} order={i} photo={photo} />)}
        </div>
        {children}
        <div aria-hidden="true" className="board-ink" data-drawing={tool ?? undefined}><ChalkBoard label="" params={params} /></div>
      </div>
      <Tray tool={tool} onPick={(next) => setTool(next === tool ? null : next)} onWipe={() => setWipes(wipes + 1)} />
    </div>
  )
}
