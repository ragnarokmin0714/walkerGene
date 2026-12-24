export interface Charge {
  /** 充到哪裡，0 到 1 */
  value: number
  /** 六位數的十六進位色碼 */
  color: string
  /** 門檻，0 到 1，畫成一條直線 */
  mark?: number
}

export interface ChargeBarParams {
  /** 由上往下排 */
  bars: readonly Charge[]
  /** 亮帶掃過的速度 */
  speed?: number
}
