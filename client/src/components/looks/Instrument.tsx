'use client'

import dynamic from 'next/dynamic'
import type { DialGroup } from '@/effects/tick-dial/types'
import { HALLS, type Hall } from '@/lib/halls'
import { useTheme } from '@/lib/preferences'

/** 選了用得到的外觀才下載 */
const SignalScope = dynamic(() => import('@/effects/signal-scope').then((module) => module.SignalScope), { ssr: false })
const OrbitTrack = dynamic(() => import('@/effects/orbit-track').then((module) => module.OrbitTrack), { ssr: false })
const FileGraph = dynamic(() => import('@/effects/file-graph').then((module) => module.FileGraph), { ssr: false })
const AppWipe = dynamic(() => import('@/effects/app-wipe').then((module) => module.AppWipe), { ssr: false })
const TickDial = dynamic(() => import('@/effects/tick-dial').then((module) => module.TickDial), { ssr: false })
const CardLinks = dynamic(() => import('@/effects/card-links').then((module) => module.CardLinks), { ssr: false })

export interface InstrumentProps {
  hall: Hall
  /** 給衛星、星團和牌取名用，例如這一廳的作品 */
  names: readonly string[]
  /** 刻度盤上的每一段，以及中間數字下面的字 */
  dial: { groups: readonly DialGroup[], labels: { unit: string, total: string } }
  text: { scope: string, orbit: string, board: string, titles: { sweep: string, wave: string, bearing: string } }
}

/** 團隊看板：每個展區是看板上不同的一塊 */
function BoardPanel({ hall, names, dial, text: { board } }: InstrumentProps) {
  switch (hall) {
    case 'works': return <FileGraph label={board} params={{ names, hub: 'WALKERGENE' }} />
    case 'early': return <AppWipe label={board} params={{}} />
    case 'data': return <TickDial label={board} params={dial} />
    case 'lab': return <CardLinks label={board} params={{ cards: names.map((name) => ({ name })) }} />
  }
}

/**
 * 展區標題旁的儀器，只出現在兩種諜報螢幕與團隊看板。
 * 外層的大小由 looks/console.css 決定，換外觀時版面才不會等到畫布出現才跳動。
 */
export function Instrument(props: InstrumentProps) {
  const { hall, names, text } = props
  const theme = useTheme()
  // 每個展區的訊號位置與軌道都不同
  const seed = HALLS.indexOf(hall) + 3

  return (
    <div className="instrument">
      {theme === 'intercept' && <SignalScope label={text.scope} params={{ seed, titles: text.titles }} />}
      {theme === 'satellite' && <OrbitTrack label={text.orbit} params={{ seed, names }} />}
      {theme === 'board' && <BoardPanel {...props} />}
    </div>
  )
}
