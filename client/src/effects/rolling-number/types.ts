export interface RollingNumberParams {
  value: number
  /** 每秒自己加多少；0 是固定的數字 */
  pace?: number
  format?: (value: number) => string
  color?: string
}
