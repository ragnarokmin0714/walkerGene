import type { Random } from '../core/random'
import type { Point } from '../core/types'

export interface OrbitHub {
  id: string
  label: string
  /** 實心徽章；沒填就是外框 */
  filled?: boolean
}

/** 從畫布上的固定位置拉一條線到某個節點 */
export interface OrbitLeader {
  hub: number
  start: Point
  bendY: number
  color: string
}

export interface OrbitPalette {
  primary: string
  highlight: string
  alarm: string
}

export interface OrbitGlobeParams {
  hubs: readonly OrbitHub[]
  seed?: number
  /** 掛在小節點旁的短字，依序平均分給各群 */
  notes?: readonly string[]
  /** 某一群亮起警示色時顯示的文字；沒給就不會有警示 */
  describeAlert?: (hub: number, random: Random) => string
  /** 從第幾個節點開始畫名牌 */
  labelFrom?: number
  /** 名牌的最小寬度；沒給就貼合文字 */
  plateWidth?: number
  /** 實心節點名牌右側的記號 */
  filledMark?: string
  leaders?: readonly OrbitLeader[]
  palette?: Partial<OrbitPalette>
  /** 轉到這個節點並停住 */
  focus?: string | null
  onSelect?: (id: string) => void
  onHover?: (id: string | null) => void
}
