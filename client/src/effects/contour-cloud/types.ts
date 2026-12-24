export interface ContourCloudParams {
  seed?: number
  /** 靜止的點數 */
  points?: number
  /** 會呼吸的圓圈數 */
  rings?: number
  /** 畫布上的文字；沒給就不寫字 */
  text?: { best: string, line: string, x: string, y: string, ticks: readonly [string, string, string] }
}
