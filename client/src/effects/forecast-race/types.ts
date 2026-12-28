export interface ForecastRaceParams {
  seed?: number
  /** 資料裡真的有多少趨勢，0 到 1 */
  lean?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    title?: string
    /** 「{count}」會換成考了幾次 */
    miss?: string
    /** 四種猜法：和今天一樣、最近的平均、照著趨勢、一直漂 */
    methods?: readonly [string, string, string, string]
  }
}
