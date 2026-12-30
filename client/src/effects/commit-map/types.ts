import type { Point } from '../core/types'

export interface CommitGroup {
  name: string
  color: string
  /** 每一週有幾次提交；一次就是一點 */
  weekly: readonly number[]
  /** 發布過幾次；同樣數量的點畫成有外圈的大點 */
  releases: number
  /** 這一團在哪裡，從 -1 到 1，正中央是 0 */
  at: Point
  /** 鏡頭拉近時寫在框上的字 */
  note?: string
}

export interface CommitMapParams {
  groups: readonly CommitGroup[]
  /** 每一週的開頭是哪一天，例如 2026-05-25；和 weekly 一樣長 */
  weeks: readonly string[]
  /** 中央方塊下面的字 */
  hub?: string
  /** 鏡頭看著第幾團；null 是自己輪流看 */
  focus?: number | null
  /** 點了第幾團 */
  onSelect?: (index: number) => void
  seed?: number
  speed?: number
}
