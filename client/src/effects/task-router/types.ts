export interface RouterTask {
  name?: string
  /** 要送到第幾個目的地 */
  to: number
}

export interface RouterTarget {
  name?: string
  /** 名稱下面的小字 */
  note?: string
  color: string
}

export interface TaskRouterParams {
  /** 左邊的工作；有名稱才會畫卡片 */
  tasks?: readonly RouterTask[]
  /** 右邊的目的地 */
  targets?: readonly RouterTarget[]
  speed?: number
}
