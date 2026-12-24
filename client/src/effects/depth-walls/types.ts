export interface DepthWallsParams {
  /** 牆的位置由種子決定；直接給 bids 和 asks 時用不到 */
  seed?: number
  /** 兩邊各有幾道牆 */
  walls?: number
  /** 掃描線的速度，1 是每 1.4 秒掃一次 */
  speed?: number
  /** 左右兩邊的牆在第幾格，0 是正中央，39 是最外側 */
  bids?: readonly number[]
  asks?: readonly number[]
  /** 牆頂的文字；沒給就不寫字 */
  format?: (side: 'bid' | 'ask', at: number) => string
}
