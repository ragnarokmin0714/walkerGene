export interface FormulaTreeParams {
  seed?: number
  /** 資料裡真的有多少規律，0 到 0.6 */
  link?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    /** 「{turn}」會換成第幾代 */
    title?: string
    score?: string
    tuned?: string
    fresh?: string
  }
}
