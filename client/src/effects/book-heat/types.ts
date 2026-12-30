export interface BookHeatParams {
  seed?: number
  /** 上下各有幾道大單排成的牆 */
  walls?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 例如「越亮，排隊的越多」 */
    scale?: string
    /** 價格撞上一道牆，例如「擋下」 */
    held?: string
    /** 牆被吃光，例如「吃光」 */
    broken?: string
    /** 右邊那排長條 */
    queue?: string
  }
}
