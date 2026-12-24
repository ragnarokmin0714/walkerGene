export interface MetaballsParams {
  seed?: number
  /** 3 到 8 顆 */
  count?: number
  /** 主色，0 到 1 的 RGB */
  color?: readonly [number, number, number]
  /** 時間流速，1 是原速 */
  speed?: number
}
