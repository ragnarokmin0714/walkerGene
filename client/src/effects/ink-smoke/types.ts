export interface InkSmokeParams {
  seed?: number
  /** 顏色，0 到 1 的 RGB；濃的地方會自己變深 */
  color?: readonly [number, number, number]
  /** 0 到 2，數字越大越濃 */
  density?: number
  speed?: number
}
