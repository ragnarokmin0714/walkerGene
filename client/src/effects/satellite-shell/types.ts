export interface City {
  name: string
  latitude: number
  longitude: number
}

export interface SatelliteShellParams {
  /** 時間快轉幾倍；1 是真實的速度 */
  speed?: number
  /** 鏡頭每秒繞幾度 */
  spin?: number
  /** 鏡頭從赤道往北抬高幾度 */
  tilt?: number
  /** 一開始是世界協調時間幾點，決定太陽照著哪一邊 */
  hour?: number
  /** 要標出來的城市；導航衛星會和看得見它的城市連線 */
  cities?: readonly City[]
  /** 太空站旁邊的字，不給就只畫框 */
  station?: string
}
