export interface TideGaugeParams {
  seed?: number
  /** 1 是每秒約 17 步 */
  speed?: number
  /** 差距放大的倍率；1 是設計稿的高度 */
  gain?: number
  /** 畫布上的文字；沒給就不寫字 */
  text?: {
    above: string
    below: string
    zones: string
    range: readonly [from: string, to: string]
  }
}
