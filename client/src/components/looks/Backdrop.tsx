'use client'

import { AerialScan } from '@/effects/aerial-scan'
import { useTheme } from '@/lib/preferences'

/** 放在文字後面，又會一直畫，所以解析度和更新率都調低 */
const AERIAL = { seed: 11, zoom: 1.7, boats: 0, detail: 0.6, fps: 15 }

/** 整頁的背景；只有衛星追蹤需要畫東西，其他外觀都交給 CSS */
export function Backdrop() {
  const theme = useTheme()

  return (
    <div aria-hidden="true" className="backdrop">
      {theme === 'satellite' && <AerialScan label="" params={AERIAL} />}
    </div>
  )
}
