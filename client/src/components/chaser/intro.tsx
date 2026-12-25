'use client'

import { createContext, use, useCallback, useMemo, useState } from 'react'

/** 開場用哪一套圖：當年的原圖，或重新畫的版本 */
export type IntroArt = 'original' | 'redrawn'

interface Intro {
  art: IntroArt
  /** 第幾次播放；換了就從頭播 */
  run: number
  playing: boolean
  play: (art: IntroArt) => void
  finish: () => void
}

const IntroContext = createContext<Intro | null>(null)

/** 上方細列的按鈕和螢幕裡的開場隔得很遠，用 context 共用狀態 */
export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Pick<Intro, 'art' | 'run' | 'playing'>>({ art: 'original', run: 0, playing: true })
  const play = useCallback((art: IntroArt) => setState(({ run }) => ({ art, run: run + 1, playing: true })), [])
  const finish = useCallback(() => setState((current) => ({ ...current, playing: false })), [])
  const value = useMemo(() => ({ ...state, play, finish }), [state, play, finish])

  return <IntroContext value={value}>{children}</IntroContext>
}

export function useIntro(): Intro {
  const intro = use(IntroContext)

  if (!intro) throw new Error('useIntro 要放在 IntroProvider 裡面')

  return intro
}
