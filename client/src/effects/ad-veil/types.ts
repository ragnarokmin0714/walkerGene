export interface AdVeilParams {
  seed?: number
  speed?: number
  /** 畫面上的字；沒給就不寫 */
  labels?: {
    /** 廣告上面的字 */
    ad?: string
    /** 右上角數到幾個，例如「擋掉 {count} 個」 */
    count?: string
  }
}
