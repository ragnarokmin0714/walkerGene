export interface ShareBar {
  name: string
  value: number
  /** 亮的那一段占整根的幾成，0 到 1 */
  share: number
  /** 輪到這一根時，寫在圖下面的一句話 */
  note?: string
}

export interface ShareBarsParams {
  /** 由左到右；最多十二根，再多字會擠在一起 */
  bars: readonly ShareBar[]
  /** 左上角的小標題 */
  title?: string
  /** 光往上掃的速度 */
  speed?: number
}
