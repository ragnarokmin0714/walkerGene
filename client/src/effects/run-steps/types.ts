export interface RunStepsParams {
  seed?: number
  /** 模擬時每一次贏的機會，0 到 1 */
  chance?: number
  /** 1 是每秒約 3 次 */
  speed?: number
  /** 圖上留最近幾次 */
  count?: number
  /** 給了就畫這份資料，不模擬：每一次是贏還是輸 */
  outcomes?: readonly boolean[]
  /** 右邊長條圖的標題 */
  title?: string
}
