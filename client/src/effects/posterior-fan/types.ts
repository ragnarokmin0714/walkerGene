export interface PosteriorFanParams {
  seed?: number
  /** 真正的走勢多平滑：相隔幾步的兩點還很像，4 到 20 */
  smoothness?: number
  /** 量到的點離真正的走勢多遠，0.15 到 0.5 */
  noise?: number
  /** 同時畫出幾種可能的走法 */
  ghosts?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    history?: string
    now?: string
    forecast?: string
    /** 量測中斷的那一段 */
    gap?: string
    /** 右下角：平滑度和雜訊的每一種組合有多可能 */
    likelihood?: string
  }
}
