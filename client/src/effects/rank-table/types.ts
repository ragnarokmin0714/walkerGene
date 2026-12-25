export interface RankItem {
  name: string
  /** 一開始的價格 */
  price: number
  /** 一天通常漲跌幾 % */
  swing: number
}

export interface RankTableParams {
  seed?: number
  items: readonly RankItem[]
  /** 用黃色標出來的那一個 */
  mine?: string
  labels?: { price?: string, change?: string, recent?: string }
  speed?: number
}
