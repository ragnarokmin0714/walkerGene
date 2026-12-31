export interface CardFlightParams {
  seed?: number
  /** 有幾張卡片 */
  cards?: number
  speed?: number
  /** 寫在卡片上的標題；不夠就只有一部分的卡片有字 */
  titles?: readonly string[]
}
