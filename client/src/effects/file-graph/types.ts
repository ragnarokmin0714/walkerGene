export interface FileGraphParams {
  seed?: number
  /** 總共幾條連線，最少每個節點各一條 */
  links?: number
  speed?: number
  /** 八個資料夾的名稱；沒給的那一個不標 */
  names?: readonly string[]
  /** 中央方塊下面的字 */
  hub?: string
  /** 游標停在節點上時輪流顯示的檔名 */
  files?: readonly string[]
  /** 鏡頭拉近時，寫在倍率前面的字 */
  zoom?: string
}
