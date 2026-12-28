export interface Star {
  name: string
  /** 圍在旁邊的東西；不同的星星有一樣的名字，就會牽一條線 */
  parts: readonly string[]
}

export interface SharedStarsParams {
  seed?: number
  /** 至少兩顆 */
  stars: readonly Star[]
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 例如「用了 {count} 樣，其中 {shared} 樣別的專案也有」 */
    summary?: string
    /** 小長條的說明：各有幾顆星星在用 */
    users?: string
  }
}
