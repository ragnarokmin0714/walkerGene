export interface FitSurfaceParams {
  seed?: number
  /** 白點離真正的曲面多遠，0 到 0.01 */
  noise?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    surface?: string
    /** 平均差多少；接在數字前面和後面 */
    error?: readonly [before: string, after: string]
    /** 下面四格：短期、長期、起伏多大、往哪邊歪 */
    dials?: readonly [string, string, string, string]
  }
}
