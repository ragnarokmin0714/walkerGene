/** 畫布上的一塊區域：左上角與寬高 */
export interface Panel {
  x: number
  y: number
  width: number
  height: number
}

export interface RandomWalkerParams {
  seed?: number
  /** 每秒走幾步；一趟是 300 步 */
  speed?: number
  /** 路徑圖與機率圖的位置；沒給就依畫布大小並排或上下排 */
  panels?: readonly [Panel, Panel]
  /** 畫布上的文字；沒給就只有百分比 */
  text?: {
    line: string
    lead: string
    band: string
    times: readonly [string, string, string]
    chance: string
    spread: (value: number) => string
    range: readonly [string, string, string]
  }
}
