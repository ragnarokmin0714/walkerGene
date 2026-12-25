export interface DeployFile {
  name: string
  /** 名稱右邊的小字，例如副檔名 */
  suffix?: string
  /** 要先有清單裡的第幾個 */
  needs?: readonly number[]
  /** 疊在別人上面的，用另一種顏色 */
  isTop?: boolean
}

export interface DeployOrderParams {
  /** 每一層最多兩個；第幾層由 needs 算出來 */
  files: readonly DeployFile[]
  labels?: {
    title?: string
    /** 做到第幾個，例如「{done} / {total}」 */
    count?: string
    note?: string
  }
  speed?: number
}
