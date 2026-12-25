export interface AerialScanParams {
  seed?: number
  /** 鏡頭移動與掃描的速度 */
  speed?: number
  /** 放大倍率；1 的時候一個街區大約 250 像素寬 */
  zoom?: number
  /** 同時追蹤幾艘船，0 到 3 */
  boats?: number
  /** 解析度的倍率；拿來當背景時可以調低 */
  detail?: number
  /** 每秒最多畫幾格 */
  fps?: number
}
