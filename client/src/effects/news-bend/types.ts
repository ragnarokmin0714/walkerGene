export interface NewsBendParams {
  seed?: number
  /** 預測有多不確定；1 是原本的寬度 */
  spread?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    now?: string
    /** 打字那一欄前面的兩個字，例如「消息」 */
    note?: string
    /** 沒有消息 */
    calm?: string
    /** 會讓數字變多的一句話 */
    good?: string
    /** 會讓數字變少的一句話 */
    bad?: string
    /** 例如「最可能是 {value}」 */
    guess?: string
  }
}
