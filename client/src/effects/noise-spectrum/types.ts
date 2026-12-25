export interface NoiseSpectrumParams {
  seed?: number
  /** 32 項東西其實分成幾組，1 到 8 */
  groups?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    spectrum?: string
    /** 藍色那一段：純粹是雜訊 */
    band?: string
    /** 最右邊那根：大家一起漲跌 */
    market?: string
    sample?: string
    cleaning?: string
    cleaned?: string
    truth?: string
    factors?: string
    /** 接在百分比後面 */
    noise?: string
  }
}
