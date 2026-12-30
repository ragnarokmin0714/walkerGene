export interface CodeDialParams {
  /** 輸入的代號；每一圈的缺口要轉到哪裡，由它算出來 */
  code: string
  /** 換一個新的物件就開鎖：每一圈的缺口一圈一圈轉到正上方 */
  open?: object
}
