import type { Point } from '../core/types'

export interface ClassBox {
  name: string
  /** 左上角的位置；整張圖是 260 × 262，方塊寬 108 */
  at: Point
  fields: readonly (readonly [name: string, type: string])[]
}

export interface ClassDiagramParams {
  boxes: readonly ClassBox[]
  /** 哪兩個方塊相連：第幾個到第幾個 */
  links?: readonly (readonly [from: number, to: number])[]
  /** 圖下面的兩行字 */
  notes?: readonly [title: string, detail: string]
  speed?: number
}
