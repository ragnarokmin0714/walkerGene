export interface PalmScanParams {
  seed?: number
  /** 比對出來的特徵點數量 */
  points?: number
  speed?: number
  /** 掃描完成時警示牌上的兩行字；沒給就不出現警示牌 */
  title?: string
  subtitle?: string
  /** 警示牌的字型；沒給就用標題字 */
  font?: string
  /** 掃完之後從頭再來 */
  loop?: boolean
}
