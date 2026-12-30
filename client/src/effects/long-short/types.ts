export interface LongShortParams {
  seed?: number
  names?: readonly string[]
  /** 改變主意的速度有多慢，0 到 1；越慢，換手越少 */
  smoothness?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 零的上面，例如「看漲」 */
    long?: string
    /** 零的下面，例如「看跌」 */
    short?: string
    /** 例如「平均每天換手 {share}」 */
    turnover?: string
  }
}
