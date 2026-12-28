export type HudKind = 'rings' | 'panel' | 'sight' | 'circuit' | 'wave'

export interface HudMark {
  kind: HudKind
  /** 在整頁的哪裡，左上角是 0,0、右下角是 1,1 */
  x: number
  y: number
  /** 半徑或寬度；設計稿像素，畫面窄的時候會縮小 */
  size: number
  /** 比頁面慢多少捲動：0 是貼在頁面上，1 是完全不動 */
  drift?: number
}

export interface HudFieldParams {
  marks: readonly HudMark[]
}
