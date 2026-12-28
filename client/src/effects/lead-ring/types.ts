export interface LeadRingParams {
  seed?: number
  /** 同一天一起動的程度，0 到 0.9 */
  link?: number
  /** 第一個真的帶著第二個動的程度，0 到 0.6；0 是沒有人帶頭 */
  lead?: number
  speed?: number
  /** 圈上的名字，三到八個 */
  names?: readonly string[]
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    title?: string
    /** 「{tested}」「{total}」會換成測了幾組、一共幾組 */
    progress?: string
    /** 「{count}」會換成找到幾個 */
    found?: string
    gold?: string
    /** 落後幾天的單位 */
    day?: string
  }
}
