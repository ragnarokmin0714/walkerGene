export interface OrbitTrackParams {
  seed?: number
  speed?: number
  /** 幾條軌道，每條上面一顆衛星；3 到 9 */
  rings?: number
  /** 衛星的名稱，依序分給每條軌道；沒給就用編號 */
  names?: readonly string[]
}
