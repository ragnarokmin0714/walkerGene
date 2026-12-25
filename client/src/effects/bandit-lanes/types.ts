export interface BanditLane {
  name: string
  /** 真正的成功率，0.25 到 0.9；畫面上是白色直線 */
  rate: number
}

export interface BanditLanesParams {
  seed?: number
  /** 要試的幾條路；不給就用五條預設的 */
  lanes?: readonly BanditLane[]
  /** 1 是每秒試 9 次 */
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    guesses?: string
    share?: string
    /** 接在試了幾次前面 */
    regret?: string
    /** 四種做法：隨便選、看上限、邊試邊學、偶爾亂選 */
    rules?: readonly [string, string, string, string]
  }
}
