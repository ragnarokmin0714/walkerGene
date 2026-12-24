export interface PhaseFanParams {
  /** 扇形張開的程度，1 是填滿整個框 */
  spread?: number
  /** 時間流動的倍率 */
  speed?: number
  /** 漂在扇形裡的點，可以各給一個名字 */
  labels?: readonly string[]
  /** 左上、左下、右下角的說明 */
  corners?: readonly [string, string, string]
}
