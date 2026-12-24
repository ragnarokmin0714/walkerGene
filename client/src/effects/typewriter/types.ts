export interface TypewriterParams {
  /** 打完最後一段就從頭再來 */
  lines: readonly string[]
  /** 每秒打幾個字 */
  speed?: number
  color?: string
  /** 每一段前面的記號 */
  prompt?: string
}
