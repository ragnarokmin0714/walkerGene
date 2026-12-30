export interface InkLettersParams {
  /** 一行一個字；窄的畫面就照這樣分行，寬的畫面排成一行。換了字，墨就散開再聚成新的 */
  words: readonly string[]
  /** 換一個新的物件就把字打散；at 是從哪裡打散（0 到 1），沒給就從正中央 */
  hit?: { at?: readonly [number, number] }
  seed?: number
}
