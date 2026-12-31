export interface BeliefFieldParams {
  seed?: number
  /** 意見差多少以內的人才聽得進去，0 到 2；小就分成好幾派，大就容易一面倒 */
  reach?: number
  speed?: number
  /** 每過一輪說一聲：第幾輪、看好的人有幾成 */
  onRound?: (round: number, bulls: number) => void
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 不看好與看好的那一邊 */
    sides?: readonly [string, string]
    /** 壞消息與好消息，各挑一則來講 */
    news?: readonly [readonly string[], readonly string[]]
    /** 例如「第 {round} 輪」 */
    round?: string
    /** 分布圖的標題 */
    belief?: string
  }
}
