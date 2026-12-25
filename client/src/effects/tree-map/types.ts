export interface TreeGroup {
  name: string
  /** 每一塊的名稱與大小；大小只看彼此的比例 */
  items: readonly (readonly [name: string, size: number])[]
}

export interface TreeMapParams {
  seed?: number
  groups: readonly TreeGroup[]
  /** 漲跌變化的速度；0 是停住 */
  speed?: number
}
