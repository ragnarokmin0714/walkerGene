export interface ArcGaugeParams {
  seed?: number
  /** 左邊那一段占多少，0 到 1；不給就自己慢慢晃 */
  value?: number
  speed?: number
  /** 大數字下面的字 */
  label?: string
  /** 左右兩段各自的名字 */
  sides?: readonly [string, string]
  /** 下面一列一列的明細，最多四列：名稱與內容 */
  rows?: readonly (readonly [string, string])[]
}
