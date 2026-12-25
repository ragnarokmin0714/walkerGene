export interface StrandSwarmParams {
  seed?: number
  /** 繞著中心飛的線有幾條 */
  curves?: number
  /** 沿著線飄的塵埃有幾顆 */
  dust?: number
  speed?: number
  /** 外圈十個節點的名稱，輪流亮起來；少於十個就只畫前面幾個，不給就不畫 */
  nodes?: readonly string[]
}
