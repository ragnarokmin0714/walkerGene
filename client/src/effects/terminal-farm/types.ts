export interface TerminalFarmParams {
  seed?: number
  /** 終端機裡一行一行跑過的文字，至少五行 */
  lines: readonly string[]
  speed?: number
  /** 三種狀態的名稱：寫、測試、完成；不給就只用顏色區分 */
  states?: readonly [string, string, string]
}
