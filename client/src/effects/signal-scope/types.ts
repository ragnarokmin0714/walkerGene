export interface SignalScopeParams {
  seed?: number
  speed?: number
  /** 三格畫面上方的標題；沒給就不留標題列 */
  titles?: { sweep: string, wave: string, bearing: string }
}
