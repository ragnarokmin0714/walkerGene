export interface BranchCommit {
  /** 0 是主線，1 到 3 是分支 */
  lane: number
  title?: string
}

export interface BranchGraphParams {
  seed?: number
  /** 由新到舊；每條分支都從最舊的那一筆分出去，做完併回主線。有標題才會列出右邊的清單 */
  commits?: readonly BranchCommit[]
  speed?: number
}
