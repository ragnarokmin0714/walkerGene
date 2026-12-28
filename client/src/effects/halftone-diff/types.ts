export interface HalftoneDiffParams {
  seed?: number
  /** 兩張差多少，0 到 1 */
  shift?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    left?: string
    right?: string
    diff?: string
  }
}
