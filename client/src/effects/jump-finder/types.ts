export interface JumpFinderParams {
  seed?: number
  /** 每一步有多少機會突然跳一下，0.01 到 0.2 */
  chance?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    price?: string
    test?: string
    /** 紅色門檻線 */
    threshold?: string
    spread?: string
    /** 虛線：一般的鐘形分布 */
    bell?: string
  }
}
