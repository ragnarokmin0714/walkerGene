export interface SparkFlightParams {
  seed?: number
  /** 幾個圓圈 */
  targets?: number
  /** 1 是每秒多一點放一次 */
  speed?: number
  /** 一次最多放幾顆 */
  volley?: number
  /** 火花從哪裡出發，佔畫布的比例 */
  origin?: readonly [x: number, y: number]
}
