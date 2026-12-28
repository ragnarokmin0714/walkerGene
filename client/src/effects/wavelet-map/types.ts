export interface WaveletMapParams {
  seed?: number
  /** 摻進去的雜訊有多大，0.1 到 1 */
  noise?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    price?: string
    map?: string
    /** 拿掉了多少；「{share}」會換成百分比 */
    verdict?: string
  }
}
