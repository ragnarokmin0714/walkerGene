export interface Alert {
  title: string
  note?: string
  /** 右下角的小字，例如日期 */
  stamp?: string
  /** 圓點與外框的顏色（#rrggbb） */
  color?: string
}

export interface AlertStackParams {
  /** 輪流出現，播完從頭開始 */
  alerts: readonly Alert[]
  speed?: number
}
