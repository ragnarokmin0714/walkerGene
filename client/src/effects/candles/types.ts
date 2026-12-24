/** 一根蠟燭：開盤、最高、最低、收盤與成交量 */
export interface Candle {
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface CandlesParams {
  seed?: number
  /** 直接給資料；沒給就依種子產生 */
  data?: readonly Candle[]
  count?: number
  /** 最後一根的跳動速度；0 是停在資料原本的樣子 */
  speed?: number
  format?: (price: number) => string
}
