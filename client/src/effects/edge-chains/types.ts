export interface EdgeChainsParams {
  seed?: number
  /** 真正的優勢：平均每天多賺百分之幾，-0.3 到 0.5 */
  edge?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    money?: string
    chains?: string
    none?: string
    /** 「{share}」會換成百分比 */
    some?: string
  }
}
