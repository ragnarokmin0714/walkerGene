import type { Point } from '../core/types'

export interface FootPrintsParams {
  /** 路線經過的點，佔整頁的比例；左上角是 0,0、右下角是 1,1 */
  path: readonly Point[]
  /** 畫面窄（不到 768 像素）的時候改走這條，因為排法不一樣 */
  narrow?: readonly Point[]
  /** 不能踩到的東西（CSS 選擇器），例如文字；走到那裡就跳過去 */
  avoid?: string
  /** 腳印多長（像素）；畫面窄的時候會縮小 */
  size?: number
  seed?: number
}
