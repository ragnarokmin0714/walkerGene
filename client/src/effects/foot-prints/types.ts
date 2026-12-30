import type { Point } from '../core/types'

/** 光打在牆上的範圍：上緣和下緣離籤頁多遠，單位是頁面的寬度；很寬的畫面以 1440 計，因為內容不會再變大 */
export type Span = readonly [top: number, bottom: number]

export interface Road {
  /** 先打到哪一邊的牆，之後左右輪流 */
  wall: 'left' | 'right'
  /** 每一次折返打在牆上的哪裡，由上往下 */
  wide: readonly Span[]
  /** 畫面窄（不到 768 像素）的時候改走這條，因為排法不一樣 */
  narrow: readonly Span[]
  /** 走完之後照最後一折的樣子繼續，直到頁面的底 */
  repeats?: boolean
}

export interface LightRoadParams {
  road: Road
  /** 光從這個東西的下緣射出來（CSS 選擇器） */
  from: string
  /** 光照到了才亮起來的東西（CSS 選擇器） */
  stops: string
  /** 腳印不能踩到的東西（CSS 選擇器），例如文字；走到那裡就跳過去 */
  avoid?: string
  /** 換了就關燈，從頭走一次 */
  run: string
  /** 走近之後的腳印多長（像素）；畫面窄的時候會縮小 */
  size?: number
  seed?: number
  /** 關燈的時候每個東西報一次 false，光照到了再報一次 true */
  onLight?: (element: Element, isLit: boolean) => void
}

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
