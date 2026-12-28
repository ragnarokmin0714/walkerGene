import type { PictureSource } from '../core/picture'

export interface ChalkPhotoParams {
  picture: PictureSource
  /** 晚幾秒開始，讓一排照片輪流畫出來 */
  delay?: number
  seed?: number
}
