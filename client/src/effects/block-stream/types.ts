export interface BlockLayer {
  name: string
  /** 顏色，寫成 #rrggbb */
  color: string
}

export interface BlockColumn {
  name: string
  /** 每一層各有幾塊，順序和 layers 相同 */
  blocks: readonly number[]
  /** 寫在最上面的字，例如總數 */
  note?: string
}

/** 吊牌：指出某一根的某一層 */
export interface BlockTag {
  column: number
  layer: number
  text: string
}

export interface BlockStreamParams {
  layers: readonly BlockLayer[]
  /** 由舊到新 */
  columns: readonly BlockColumn[]
  /** 由舊到新 */
  tags?: readonly BlockTag[]
  speed?: number
  /** 左上角的一句說明 */
  title?: string
}
