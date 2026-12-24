export interface GlowAreaData {
  /** 面積圖，畫在左邊的刻度 */
  area: readonly number[]
  /** 比率線，0 到 1，畫在右邊的刻度 */
  rate: readonly number[]
  /** 打平需要的比率，畫成虛線 */
  even: number
}

export interface GlowAreaParams {
  seed?: number
  /** 1 是每秒約 2 步 */
  speed?: number
  /** 保留幾點 */
  points?: number
  /** 模擬時每一步賺錢的機會，0 到 1 */
  chance?: number
  /** 給了就畫這份資料，不模擬 */
  data?: GlowAreaData
  /** 左邊刻度的寫法 */
  format?: (value: number) => string
}
