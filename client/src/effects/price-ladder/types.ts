export interface Rung {
  name: string
  color: string
  /** 自己估的價格，0 到 1 */
  own: number
  /** 市場價格，0 到 1；梯子以它為中心 */
  ask: number
  /** 離市場價格 1、2、3⋯⋯格的數量，0 到 1 */
  depth: readonly number[]
  /** 最近的差距，單位是百分之一 */
  edge: readonly number[]
}

export interface PriceLadderParams {
  seed?: number
  speed?: number
  /** 市場價格慢幾秒才跟上自己的估價 */
  lag?: number
  /** 兩座梯子的名稱 */
  names?: readonly [string, string]
  /** 估價前面的文字 */
  tag?: string
  /** 給了就畫這份資料，不模擬 */
  rungs?: readonly Rung[]
}
