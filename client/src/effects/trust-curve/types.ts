export interface TrustCurveParams {
  seed?: number
  /** 說話的習慣：0 剛剛好，正的是太有把握，負的是太保守 */
  lean?: number
  speed?: number
  /** 圖上的字；{} 裡是會換成數字的地方 */
  labels?: {
    /** 橫的：說有幾成 */
    said?: string
    /** 直的：真的有幾成 */
    came?: string
    /** 分數的名稱 */
    score?: string
    /** 分數拆成的三份：說得不準、分得開、事情本身多難猜 */
    parts?: readonly [string, string, string]
    /** 例如「平均差 {value}」 */
    gap?: string
    /** 例如「考了 {count} 題」 */
    count?: string
  }
}
