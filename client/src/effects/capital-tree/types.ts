export interface CapitalTreeParams {
  seed?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    title?: string
    /** 右上角：分散之後，等於平均分給幾項 */
    spread?: string
    /** 四組的名字 */
    groups?: readonly [string, string, string, string]
  }
}
