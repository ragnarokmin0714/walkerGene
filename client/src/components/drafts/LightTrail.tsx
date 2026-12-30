'use client'

import { useEffect, useMemo, useState } from 'react'
import { LIGHT_ROADS, type DraftPage } from '@/content/draft-pages'
import { LightRoad } from '@/effects/foot-prints'

const TAB = '.white-nav [aria-current]'
/** 光照到之前只有黑影的東西；長相寫在 light.css 的 data-lit */
const STOPS = '.white-big, .ink-card, .ink-sheets li, .fog-lens, .envelope, .receipt, .ink-slip, .ink-sign'
/** 腳印不能踩在字上 */
const AVOID = '.white-title, .white-hint, .white-about li, .white-about p, .ink-word button, .ink-sheets, .envelope, .receipt, .ink-slip, .ink-sign'

const setLight = (element: Element, isLit: boolean) => element.setAttribute('data-lit', String(isLit))

/** 從現在這一頁的籤頁射出來的光；換頁就換一條路，再按一次同一個籤頁會重新走一遍 */
export function LightTrail({ page }: { page: DraftPage | 'home' }) {
  const [round, setRound] = useState(0)
  const params = useMemo(() => ({
    road: LIGHT_ROADS[page], run: `${page}-${round}`, from: TAB, stops: STOPS, avoid: AVOID, onLight: setLight,
  }), [page, round])

  useEffect(() => {
    const replay = ({ target }: MouseEvent) => {
      if (!(target instanceof Element) || !target.closest(TAB)) return

      window.scrollTo({ top: 0 })
      setRound((count) => count + 1)
    }

    document.addEventListener('click', replay)

    return () => document.removeEventListener('click', replay)
  }, [])

  return <LightRoad label="" params={params} />
}
