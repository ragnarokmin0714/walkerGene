import { clamp, mix } from '../core/math'
import { findOnPage, pageBoxes } from '../core/page-view'
import { foldRoad, isNarrow, middleOf, type Leg } from './road'
import { footLength, isDry, layTrail, type Step } from './trail'
import type { LightRoadParams } from './types'

/** 照一種版面排好的路 */
export interface RoadPlan {
  legs: readonly Leg[]
  steps: readonly Step[]
  /** 不能踩的地方 */
  dry: readonly DOMRect[]
}

interface PageLayout {
  width: number
  height: number
  /** 光從這個籤頁出來 */
  tab: DOMRect
}

/** 把路折好、把腳印排好；踩到字的那幾步拿掉 */
export function planRoad(canvas: HTMLCanvasElement, params: LightRoadParams, { width, height, tab }: PageLayout): RoadPlan {
  const { road, avoid, size } = params
  /** 籤頁右邊那條斜邊有多斜 */
  const slant = isNarrow(width) ? 19 : 29
  // 往上藏進籤頁一點，兩邊才接得起來
  const y = tab.bottom - 2
  const legs = foldRoad({ road, start: [[tab.left, y], [tab.right - slant, y]], width, height })
  const dry = avoid ? pageBoxes(canvas, findOnPage(canvas, avoid)) : []
  const longest = footLength(width, size)
  // 從遠到近：籤頁旁邊的腳印很小，愈走愈大
  const steps = layTrail(middleOf(legs, width), (walked) => longest * mix(0.24, 1, clamp(walked / width)))

  return { legs, dry, steps: steps.filter((step) => !isDry(dry, step, step.length * 0.65)) }
}
