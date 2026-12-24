export interface LedSignParams {
  /** 一段接一段播，每段用自己的顏色 */
  segments: readonly { text: string, color: string }[]
  /** 直的有幾顆燈；越多，字越細緻 */
  rows?: number
  /** 每秒往左走幾顆燈 */
  speed?: number
}
