import type { Random } from '../core/random'

export interface DropHistogramParams {
  seed?: number
  /** 橫軸的範圍 */
  range?: readonly [number, number]
  bins?: number
  /** 小於這個值的格子用紅色 */
  split?: number
  /** 只統計最近幾筆 */
  keep?: number
  /** 掉落的速度，1 大約是 1.4 秒一顆 */
  speed?: number
  /** 產生下一筆數值；預設是兩群混在一起的示範資料 */
  sample?: (random: Random) => number
  format?: (value: number) => string
  /** 畫布上的文字；沒給就只有數字 */
  text?: { title?: string, note?: string, low?: string, high?: string, foot?: string }
}
