export interface DriftDashesParams {
  seed?: number
  /** 幾條短線，100 到 1600 */
  count?: number
  speed?: number
  /** 三個步驟的名字：推著走、排整齊、回到原點 */
  steps?: readonly [string, string, string]
}
