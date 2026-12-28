export interface SampleTracesParams {
  seed?: number
  /** 線有多抖，0 到 1 */
  noise?: number
  speed?: number
  /** 一到五條線的名字；不給就畫三條沒有名字的 */
  names?: readonly string[]
}
