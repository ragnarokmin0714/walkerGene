export interface PriceGridParams {
  seed?: number
  /** 1 是每秒七個交易日；0 是停住 */
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 左上角：履約價 */
    strike?: string
    /** 欄名，例如「{days} 天」 */
    days?: string
    /** 目前框到的那一格，例如「{strike} 買權，{days} 天」 */
    picked?: string
    /** 股價漲 1 元時它漲多少，例如「漲 1 元，它漲 {delta} 元」 */
    delta?: string
    volatility?: string
    note?: string
  }
}
