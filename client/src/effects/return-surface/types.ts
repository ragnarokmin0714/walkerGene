import type { Study, Walk } from './model'

export interface ReturnSurfaceParams {
  seed?: number
  /** 買賣一次扣掉本金的萬分之幾 */
  fee?: number
  speed?: number
  /** 換到下一段日子就說一聲，頁面可以拿同一份結果去畫別的圖 */
  onWindow?: (study: Study, walk: Walk) => void
  labels?: {
    /** 兩個方向各是什麼 */
    fast?: string
    slow?: string
    /** 左上角色階的標題 */
    scale?: string
    /** 所有搭配的成績分布 */
    spread?: string
    /** 右上角：最好的成績 */
    best?: string
    /** 例如「第 {window} / {total} 段」 */
    window?: string
  }
}
