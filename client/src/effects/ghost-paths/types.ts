export interface GhostPathsParams {
  seed?: number
  /** 背景有幾條淡淡的路線 */
  ghosts?: number
  /** 正在走的路線有幾條，最多四條 */
  walkers?: number
  /** 1 是每秒約 9 步；走完 180 步會停一下再重來 */
  speed?: number
}
