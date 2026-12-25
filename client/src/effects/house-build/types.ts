export interface HouseBuildParams {
  /** plan 只畫圖紙，model 只蓋房子（需要 WebGL2）；沒給就從頭播到尾，共 30 秒 */
  part?: 'plan' | 'model'
  /** 1 是原速 */
  speed?: number
  /** 十字游標旁邊的名字；沒給就不寫 */
  cursor?: string
  /** 圖框右邊的案名；沒給就不寫 */
  project?: string
}
