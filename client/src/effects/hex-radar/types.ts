export interface HexRadarParams {
  /** 六個角的長度，0 到 1，從正上方開始順時針；預設六個角一樣長 */
  values?: readonly number[]
  /** 六個角的名稱 */
  labels?: readonly string[]
  /** 起伏的幅度，0 是完全不動 */
  sway?: number
  speed?: number
}
