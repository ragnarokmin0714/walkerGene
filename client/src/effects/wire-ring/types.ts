import type { Point } from '../core/types'

/** 一條線；座標以圓環中心為原點 */
export interface Wire {
  start: Point
  end: Point
  /** 從起點往哪個方向離開，例如 [1, 0] 是往右 */
  leave: Point
  color: string
  alpha: number
  dash?: readonly number[]
  /** always：一直有光點在跑；turns：和其他線輪流 */
  flow?: 'always' | 'turns'
}

export interface WireRingParams {
  /** 幾條線，平均分布在四周；也可以直接給每條線的位置 */
  wires?: number | readonly Wire[]
  /** 指針附近的刻度與發亮的線用這個顏色，#rrggbb */
  accent?: string
  /** 刻度在這個角度最長，單位是度，正上方是 0 */
  pointer?: number
  speed?: number
  /** 圓環中心離畫布正中央多遠 */
  offset?: Point
  /** 設計稿的寬度；自己給線的位置時一起指定，畫布縮放後才對得準 */
  designWidth?: number
}
