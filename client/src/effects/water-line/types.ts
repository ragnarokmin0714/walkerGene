export interface WaterLineParams {
  seed?: number
  /** 平均偏向賺還是賠，-1 到 1 */
  lean?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    title?: string
    high?: string
    drop?: string
  }
}
