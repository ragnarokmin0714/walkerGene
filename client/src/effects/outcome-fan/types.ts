export interface Picked {
  /** 第幾個結果 */
  index: number
  /** 連到幾個線索 */
  count: number
  /** 每一種線索各有幾個 */
  kinds: readonly number[]
}

export interface OutcomeFanParams {
  seed?: number
  /** 有幾個線索 */
  nodes?: number
  speed?: number
  /** 可能的結果，由上到下；最多 6 個 */
  outcomes?: readonly string[]
  /** 最上面那個連到很多線索的來源 */
  hub?: string
  /** 寫在外圍幾個線索旁邊的名字 */
  names?: readonly string[]
  /** 換了一個結果就說一聲 */
  onPick?: (picked: Picked) => void
  /** 例如「{count} 條線索」；沒給就不畫底下的長條 */
  links?: string
}
