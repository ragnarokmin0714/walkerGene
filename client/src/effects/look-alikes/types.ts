export interface LookAlikesParams {
  seed?: number
  /** 找幾段最像的，3 到 16 */
  count?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    recent?: string
    next?: string
    profile?: string
    /** 結論；「{count}」「{up}」會換成幾段、其中幾段後來上漲 */
    verdict?: string
  }
}
