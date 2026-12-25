export interface FlowBucketsParams {
  seed?: number
  /** 有人知道內情時，買賣有多一面倒，0.6 到 0.98 */
  lean?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    gap?: string
    average?: string
    buckets?: string
    buy?: string
    sell?: string
    calm?: string
    toxic?: string
  }
}
