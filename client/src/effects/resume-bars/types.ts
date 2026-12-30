export interface ResumeBarsParams {
  seed?: number
  speed?: number
  /** 四支影片的名稱 */
  names?: readonly string[]
  /** 畫面上的字；沒給就不寫 */
  labels?: {
    online?: string
    offline?: string
    /** 接回來時，例如「從第 {piece} 段接著抓」 */
    resume?: string
    done?: string
  }
}
