export interface MinuteWallParams {
  seed?: number
  /** 一天遇到大事的機會，0 到 1；遇到的那一整欄會特別亮 */
  jumps?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 例如「{count} 格，一格是半小時」 */
    title?: string
    /** 亮的意思，例如「越亮，起伏越大」 */
    scale?: string
    /** 最亂的一天，例如「第 {day} 天最亂：{move}」 */
    worst?: string
    /** 下面那條線 */
    price?: string
  }
}
