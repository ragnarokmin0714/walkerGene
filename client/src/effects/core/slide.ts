import { clamp, mix } from './math'
import { bezier } from './path'

/** 一開始很快、慢慢停下來；和 CSS 的 cubic-bezier(.3, .8, .3, 1) 相同 */
function settleDown(share: number): number {
  let [low, high] = [0, 1]

  for (let i = 0; i < 14; i++) {
    const middle = (low + high) / 2

    if (bezier(middle, [0, 0.3, 0.3, 1]) < share) low = middle
    else high = middle
  }

  return bezier((low + high) / 2, [0, 0.8, 1, 1])
}

/**
 * 換了目標就滑過去的數字，用來搬動清單裡的一列或一張卡片。
 * 半路又換目標時，從現在的位置重新出發，不會跳一下。
 */
export function createSlide(start: number, seconds: number) {
  let from = start
  let target = start
  let elapsed = seconds
  const value = () => mix(from, target, settleDown(clamp(elapsed / seconds)))

  return {
    moveTo: (next: number) => {
      if (next === target) return

      from = value()
      target = next
      elapsed = 0
    },
    advance: (dt: number) => {
      elapsed += dt
    },
    /** 停用動態時時間不會前進，直接給終點 */
    at: (still: boolean): number => (still ? target : value()),
  }
}
