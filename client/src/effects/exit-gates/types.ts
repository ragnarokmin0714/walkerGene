export interface ExitGatesParams {
  seed?: number
  /** 上面那道門離起點多遠，6 到 34；下面那道固定是 14 */
  reach?: number
  /** 往上（1）或往下（-1）漂的傾向 */
  lean?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    title?: string
    /** 例如「走了 {count} 條」 */
    count?: string
    now?: string
    top?: string
    bottom?: string
    time?: string
    /** 例如「平均多久出去：{share} 的時間」 */
    note?: string
  }
}
