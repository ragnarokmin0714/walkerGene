export interface PairSweepParams {
  seed?: number
  /** 每買賣一次要付多少，單位是 % */
  fee?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 例如「試過 {count} 種」 */
    tested?: string
    /** 直的軸，例如「快線幾天」 */
    fast?: string
    /** 橫的軸，例如「慢線幾天」 */
    slow?: string
    /** 例如「冠軍：{fast} 天和 {slow} 天」 */
    winner?: string
    /** 挑選用的那一段 */
    practice?: string
    /** 挑完之後的那一段 */
    later?: string
  }
}
