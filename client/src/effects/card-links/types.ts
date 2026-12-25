export interface LinkCard {
  name: string
  /** 名稱下面左右各一小段字 */
  notes?: readonly [string, string]
}

export interface CardLinksParams {
  seed?: number
  /** 桌上的牌，最多七張；不給就只畫線 */
  cards?: readonly LinkCard[]
  speed?: number
}
