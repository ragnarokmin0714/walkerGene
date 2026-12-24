import { flushSync } from 'react-dom'

/** 用 View Transitions 讓元素滑到新位置；瀏覽器不支援或停用動態時直接更新 */
export function withTransition(motion: boolean, update: () => void) {
  if (!motion || !document.startViewTransition) {
    update()

    return
  }

  document.startViewTransition(() => flushSync(update))
}
