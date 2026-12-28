export interface FiberGroup {
  name: string
  /** 顏色，寫成 #rrggbb */
  color: string
  /** 幾根纖維、幾根立在外面的針 */
  fibers: number
  pins: number
  /** 名稱底下的字 */
  note?: string
  /** 輪到這一組時，從右邊送出來的字 */
  result?: string
}

export interface FiberTorusParams {
  seed?: number
  /** 最多 8 組，依序輪流亮起來 */
  groups: readonly FiberGroup[]
  /** 從多高的地方看，-60 到 60 度 */
  tilt?: number
  speed?: number
}
