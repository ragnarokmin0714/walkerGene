export interface ScoreLadderParams {
  seed?: number
  /** 幾分以上才收，40 到 80 */
  pass?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 三項各給幾分：訊號、把握、花費 */
    parts?: readonly [string, string, string]
    /** 例如「{level} 分以上才收」 */
    rule?: string
    /** 例如「第 {id} 個提案」 */
    name?: string
    take?: string
    skip?: string
    stop?: string
    /** 三種結果各自的原因；{gap} 是差幾分 */
    enough?: string
    short?: string
    full?: string
    /** 例如「收下的平均 {taken}，沒收的平均 {passed}」 */
    note?: string
  }
}
