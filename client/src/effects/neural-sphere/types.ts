import type { Point } from '../core/types'

export interface NeuralSphereParams {
  seed?: number
  /** 節點數；越多越密，也越吃效能 */
  nodes?: number
  /** 從球上往外拉的訊號線；沒給就不拉 */
  cables?: {
    colors: readonly string[]
    /** 接到畫布上的哪一點；沒給就是右上方的邊緣 */
    target?: Point
  }
  /** 球在畫布裡的大小：右側保留的寬度，以及半徑佔寬、高的比例 */
  fit?: { inset: number, x: number, y: number }
}
