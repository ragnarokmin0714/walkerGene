export interface QueryLine {
  text: string
  /** 屬於第幾步；輪到那一步時整行亮起來 */
  step: number
  /** SQL 的關鍵字，用粗體 */
  isKeyword?: boolean
}

export interface QueryStepsParams {
  /** 左邊的程式與右邊的 SQL，說的是同一件事 */
  code: readonly QueryLine[]
  query: readonly QueryLine[]
  /** 每一步在做什麼，寫在左下角 */
  steps: readonly string[]
  /** 算出來的結果，由大到小，畫前三名 */
  rows?: readonly { name: string, total: number }[]
  labels?: {
    /** 左下角說明的小標題 */
    meaning?: string
    name?: string
    total?: string
    note?: string
  }
  speed?: number
}
