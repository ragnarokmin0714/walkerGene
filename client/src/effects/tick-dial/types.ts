export interface DialGroup {
  name?: string
  /** 輪到這一組時，中間顯示的數字 */
  value: number
  /** 占幾格刻度 */
  ticks: number
  /** 輪到時的顏色 */
  color: string
  /** 平常的顏色，不給就是灰色 */
  idle?: string
}

export interface TickDialParams {
  /** 沿著圓圈順時針排，由正上方開始 */
  groups?: readonly DialGroup[]
  speed?: number
  /** 中間數字下面的字；total 用在一開始從零數上來的時候 */
  labels?: { unit?: string, total?: string }
}
