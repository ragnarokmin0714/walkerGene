'use client'

import { OrbitTrack } from '@/effects/orbit-track'
import { SignalScope } from '@/effects/signal-scope'
import { HALLS, type Hall } from '@/lib/halls'
import { useTheme } from '@/lib/preferences'

export interface InstrumentProps {
  hall: Hall
  /** 給衛星取名用，例如這一廳的作品 */
  names: readonly string[]
  text: { scope: string, orbit: string, titles: { sweep: string, wave: string, bearing: string } }
}

/**
 * 展區標題旁的儀器，只出現在兩種諜報螢幕。
 * 外層的大小由 looks/console.css 決定，換外觀時版面才不會等到畫布出現才跳動。
 */
export function Instrument({ hall, names, text }: InstrumentProps) {
  const theme = useTheme()
  // 每個展區的訊號位置與軌道都不同
  const seed = HALLS.indexOf(hall) + 3

  return (
    <div className="instrument">
      {theme === 'intercept' && <SignalScope label={text.scope} params={{ seed, titles: text.titles }} />}
      {theme === 'satellite' && <OrbitTrack label={text.orbit} params={{ seed, names }} />}
    </div>
  )
}
