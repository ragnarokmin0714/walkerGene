export type ChalkTool = 'white' | 'yellow' | 'pink' | 'eraser'

export interface ChalkBoardParams {
  /** 手上拿的東西；空著手就是 null */
  tool: ChalkTool | null
  /** 數字每加一就整塊擦乾淨 */
  wipes: number
  seed?: number
}
