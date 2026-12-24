export interface FollowRibbonParams {
  seed?: number
  /** 跟著走的那條線慢幾秒 */
  lag?: number
  speed?: number
  /** 帶頭那條線在某個時間的位置，0 到 1；預設是平滑起伏加一點抖動 */
  lead?: (time: number) => number
  text?: { from: string, to: string, ticks: readonly (readonly [number, string])[] }
}
