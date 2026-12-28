export interface HonestBandParams {
  seed?: number
  /** 說好要有多少落在範圍裡，0.5 到 0.98 */
  level?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    title?: string
    inside?: string
    /** 「{count}」會換成幾次 */
    misses?: string
    /** 「{level}」會換成說好的百分比 */
    target?: string
  }
}
