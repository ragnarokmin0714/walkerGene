export interface CodeBallParams {
  seed?: number
  /** 有幾個點 */
  nodes?: number
  /** 轉動與跳出名字的快慢；1 是平常 */
  speed?: number
  /** 照種類還是照群組上色；沒給就輪流 */
  by?: 'kind' | 'group'
  /** 不畫哪幾種點、哪幾種線 */
  hidden?: readonly number[]
  hiddenLinks?: readonly number[]
  /** 放大幾倍；1 是整顆都看得到 */
  zoom?: number
  labels?: {
    /** 六種點的名字，順序和 KINDS 一樣：函式、類別、方法、模組、變數、外部 */
    kinds?: readonly string[]
    /** 照群組上色時圖例的標題 */
    groups?: string
  }
}
