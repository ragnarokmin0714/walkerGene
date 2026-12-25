import { clamp } from './math'

/** 一格畫面最多補幾步；分頁剛切回來時不要一次補太多 */
const MAX_STEPS = 3

/**
 * 每隔固定秒數推進一步的節拍器。
 * 回傳離下一步走了幾成（0 到 1），畫面可以用它平滑捲動。
 */
export function createTicker(every: number, tick: () => void) {
  let elapsed = 0

  return (dt: number): number => {
    elapsed += dt

    for (let i = 0; elapsed > every && i < MAX_STEPS; i++) {
      elapsed -= every
      tick()
    }

    if (elapsed > every) elapsed = 0

    return clamp(elapsed / every)
  }
}

/** 先跑幾步，讓一開始的畫面就有內容 */
export function warmUp(steps: number, tick: () => void) {
  for (let i = 0; i < steps; i++) tick()
}
