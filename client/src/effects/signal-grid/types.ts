export interface SignalGridParams {
  seed?: number
  rows?: number
  columns?: number
  /** 1 是每秒約 2.6 欄 */
  speed?: number
  /** 每一列左邊的名稱；沒給就不留位置 */
  labels?: readonly string[]
  /** 左右兩端的時間 */
  range?: readonly [from: string, to: string]
}
