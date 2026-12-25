export interface TailCloudParams {
  seed?: number
  /** 兩邊平常有多同步，-0.8 到 0.9 */
  link?: number
  /** 尾巴有多厚：2 最厚，越大越接近一般的鐘形；整數，2 到 15 */
  tail?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    pair?: string
    crash?: string
    curve?: string
    counts?: string
    /** 三條長條：實際看到的、厚尾巴算的、鐘形算的 */
    bars?: readonly [string, string, string]
  }
}
