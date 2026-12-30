'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { ChalkBoard } from '@/effects/chalk-board'
import type { ChalkTool } from '@/effects/chalk-board/types'

const TOOLS = ['white', 'yellow', 'pink', 'eraser'] as const satisfies readonly ChalkTool[]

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

/** 木框黑板：上面可以放東西，也真的可以寫。再按一次手上的粉筆就是放回去 */
export function Slate({ children }: { children: React.ReactNode }) {
  const [tool, setTool] = useState<ChalkTool | null>(null)
  const [wipes, setWipes] = useState(0)
  const params = useMemo(() => ({ tool, wipes }), [tool, wipes])

  return (
    <div className="board">
      <div className="board-slate">
        {children}
        <div aria-hidden="true" className="board-ink" data-drawing={tool ?? undefined}><ChalkBoard label="" params={params} /></div>
      </div>
      <Tray tool={tool} onPick={(next) => setTool(next === tool ? null : next)} onWipe={() => setWipes(wipes + 1)} />
    </div>
  )
}
