import type { PictureSource } from '../core/picture'

export interface InkPhotoParams {
  pictures: readonly PictureSource[]
  /** 換一個新的物件就換一張；at 是墨從哪裡開始暈（0 到 1，左上角是 0,0），to 是換到第幾張，沒給就是下一張 */
  hit?: { at?: readonly [number, number], to?: number }
  /** 暈開的是第幾張 */
  onReveal?: (index: number) => void
  /** 第一張幾秒後才從白紙上暈開，讓幾張照片輪流出現；沒給就一開始就在 */
  delay?: number
  /** 沒有人點的時候，每隔幾秒自己換一張；沒給就不換 */
  every?: number
  seed?: number
  speed?: number
}
