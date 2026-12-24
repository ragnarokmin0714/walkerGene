export interface LinkMatrixParams {
  seed?: number
  /** 幾項互相比較；直接給 names 和 values 時用不到 */
  size?: number
  /** 亮框移動的速度，1 是每 1.1 秒換一對 */
  speed?: number
  names?: readonly string[]
  /** 第 i 列第 j 欄是第 i 項和第 j 項有多像，0 到 1 */
  values?: readonly (readonly number[])[]
}
