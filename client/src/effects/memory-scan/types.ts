export interface MemoryScanParams {
  seed?: number
  speed?: number
  /** 畫面上的字；沒給就不寫 */
  labels?: {
    /** 遊戲裡的那個數字叫什麼，例如「血量」 */
    value?: string
    /** 例如「第 {step} 次掃描，等於 {value}」 */
    scan?: string
    /** 找到之後 */
    found?: string
    /** 鎖住之後 */
    locked?: string
  }
}
