export interface LagBarsParams {
  seed?: number
  /** 模擬時第二條線落後幾步，-20 到 20；一步是四分之一秒 */
  shift?: number
  /** 第二條線混進多少雜訊，0 到 1 */
  noise?: number
  /** 1 是每秒重算約 3 次 */
  speed?: number
  /** 給了就畫這份資料，不模擬：每一種錯開方式的相關程度，-1 到 1 */
  values?: readonly number[]
  /** 底下刻度的文字，由左到右 */
  range?: readonly [from: string, middle: string, to: string]
}
