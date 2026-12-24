type Rgb = readonly [number, number, number]

export interface PixelNumberParams {
  value: number
  /** 從哪個數字開始往上跳；沒給就是 0 */
  from?: number
  /** 只能產生等寬字型裡有的字：數字、逗號、小數點、貨幣符號 */
  format?: (value: number) => string
  /** 由上到下的漸層與外圍光暈 */
  colors?: { top: Rgb, bottom: Rgb, glow: string }
  /** 一個點陣像素最多放大幾倍 */
  maxScale?: number
}
