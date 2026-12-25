export interface LedgerEntry {
  /** 從第幾天開始是真的 */
  since: number
  /** 第幾天才記到帳上 */
  known: number
  /** 數量增加多少，負的是減少 */
  change: number
}

export interface TwoClocksParams {
  entries: readonly LedgerEntry[]
  /** 圖上總共有幾天，從第 0 天開始 */
  days: number
  /** 第幾天要寫成什麼；不給就直接寫數字 */
  dayName?: (day: number) => string
  labels?: {
    /** 縱軸與橫軸的名稱 */
    known?: string
    since?: string
    /** 目前指到的問題，例如「{since} 有幾箱？照 {known} 的帳」 */
    question?: string
    note?: string
  }
  speed?: number
}
