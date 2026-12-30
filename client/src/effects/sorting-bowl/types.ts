export interface SortingBowlParams {
  seed?: number
  /** 最後留下幾張，1 到 9 */
  keep?: number
  speed?: number
  /** 每畫一格就說現在走到第幾秒，旁邊的字才跟得上 */
  onTime?: (seconds: number) => void
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 倒進來的時候，例如「{count} 張紙條」 */
    poured?: string
    /** 一張一張看的時候，例如「還有 {count} 張」 */
    left?: string
    /** 看完之後，例如「留下 {count} 張」 */
    kept?: string
    /** 掉到下面的那一堆 */
    heap?: string
  }
}
