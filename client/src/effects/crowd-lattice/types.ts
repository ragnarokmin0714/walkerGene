export interface CrowdLatticeParams {
  seed?: number
  /** 大家有多浮躁：1 是臨界點，越低越會一窩蜂，越高越各做各的；0.7 到 1.4 */
  heat?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    herding?: string
    mixed?: string
    /** 接在百分比後面 */
    buying?: string
    newsBuy?: string
    newsSell?: string
    order?: string
    row?: string
    neighbours?: string
  }
}
