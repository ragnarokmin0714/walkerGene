import { flushSync } from 'react-dom'

/**
 * 用 View Transitions 讓元素滑到新位置；瀏覽器不支援或停用動態時直接更新。
 * kind 會在轉場期間寫在 html 的 data-transition 上，CSS 依它決定整頁要不要跟著動。
 */
export function withTransition(motion: boolean, update: () => void, kind?: string) {
  if (!motion || !document.startViewTransition) {
    update()

    return
  }

  const root = document.documentElement

  if (kind) root.dataset.transition = kind
  document.startViewTransition(() => flushSync(update)).finished
    .finally(() => delete root.dataset.transition)
}
