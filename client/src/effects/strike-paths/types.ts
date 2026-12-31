export interface StrikePathsParams {
  seed?: number
  /** 價格每一步動多大；1 是平常 */
  spread?: number
  /** 那條線離現在多遠；0 是剛好在線上，正的是線在上面 */
  gap?: number
  speed?: number
  /** 機會變了就說一聲，0 到 1 */
  onChance?: (chance: number) => void
  /** 圖上的字；{value} 會換成數字 */
  labels?: {
    past?: string
    now?: string
    close?: string
    strike?: string
    /** 收在線上的機會，例如「收在線上 {value}」 */
    chance?: string
  }
}
