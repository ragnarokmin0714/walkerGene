export interface BubbleTapeParams {
  seed?: number
  /** 大筆成交有多常見，0 到 1 */
  bulk?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    buy?: string
    sell?: string
    /** 虛線：照數量算的平均價 */
    average?: string
    /** 例如「{count} 筆」 */
    count?: string
  }
}
