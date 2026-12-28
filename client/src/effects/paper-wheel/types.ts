export interface PaperWheelParams {
  seed?: number
  /** 輪子裡面有幾條細線，0 到 320 */
  lines?: number
  /** 每條路上最多幾個行者，0 到 20 */
  walkers?: number
  speed?: number
  /** 整圈放在正中央，把中間留給別的東西；平常只看得到右半圈 */
  whole?: boolean
  /** 印在輪子上的字，一行一句，最多用到二十四句；不給就印亂數 */
  words?: readonly string[]
}
