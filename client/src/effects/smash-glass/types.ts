import type { PictureSource } from '../core/picture'

export interface SmashGlassParams {
  /** 一片疊著一片的照片，敲碎一片就露出下一片 */
  pictures: readonly PictureSource[]
  /** 照片佔畫布的哪一塊（左、上、寬、高，佔畫布的比例）；碎片會掉到外面 */
  frame: readonly [number, number, number, number]
  /** 換一個新的物件就敲一下；at 是敲在照片的哪裡（0 到 1），沒給就隨便敲 */
  hit?: { at?: readonly [number, number] }
  /** 露出第幾張 */
  onReveal?: (index: number) => void
  seed?: number
}
