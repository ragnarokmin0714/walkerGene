export interface FlowLinesParams {
  seed?: number
  /** 幾條線 */
  lines?: number
  /** 沿線移動的光點數 */
  motes?: number
  /** 左右兩個節點離畫布邊緣的距離（設計稿像素） */
  inset?: readonly [number, number]
}
