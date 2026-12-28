export interface PayoffMatrixParams {
  seed?: number
  /** 每一列的名稱，最多 5 列 */
  names: readonly string[]
  /** 價格起伏的幅度，0.2 到 3 */
  sway?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    down?: string
    same?: string
    up?: string
    /** 右邊那一欄：停在現在的位置 */
    now?: string
    total?: string
    /** 例如「最壞 {value}」 */
    worst?: string
    best?: string
    note?: string
  }
}
