export interface YieldFrame {
  /** 右上角的字，例如這是什麼時候 */
  name: string
  /** 借三個月、五年、十年、三十年的年利率（%） */
  rates: readonly [number, number, number, number]
  /** 到下一張要走幾步，中間自動補滿，再加一點起伏；不給就是一步 */
  steps?: number
}

export interface YieldCurveParams {
  frames: readonly YieldFrame[]
  labels?: {
    title?: string
    /** 橫軸上的四個期限 */
    terms?: readonly [string, string, string, string]
    /** 十年減三個月；不給就不寫這一行 */
    gap?: string
    /** 差距是負的時候接在後面 */
    inverted?: string
  }
  speed?: number
}
