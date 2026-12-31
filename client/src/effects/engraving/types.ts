export interface EngravingParams {
  seed?: number
  /** 光從哪一邊來：-1 是最左邊，1 是最右邊 */
  light?: number
  /** 刻線多密；1 是平常 */
  density?: number
  speed?: number
  /** 墨水與紙的顏色 */
  ink?: string
  paper?: string
}
