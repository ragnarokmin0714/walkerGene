export interface SignalSieveParams {
  seed?: number
  /** 真的有用的訊號有多明顯，1 到 6 */
  gain?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    /** 上面那一片：全部都沒用 */
    empty?: string
    /** 下面那一片：混了幾個真的有用的 */
    mixed?: string
    /** 右上角；「{count}」會換成留下幾個 */
    kept?: string
    /** 最下面；「{count}」會換成幾個只是運氣好 */
    lucky?: string
  }
}
