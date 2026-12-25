interface DragTargets {
  /** 現在可不可以拖；圖紙還沒立起來之前沒有東西好轉 */
  canStart: () => boolean
  /** 從上一次到現在移動了多少 CSS 像素 */
  move: (dx: number, dy: number) => void
  /** 按住與放開 */
  hold: (isHeld: boolean) => void
}

/** 拖曳轉動鏡頭；回傳移除監聽的函式 */
export function listenDrag(canvas: HTMLCanvasElement, { canStart, move, hold }: DragTargets): () => void {
  const controller = new AbortController()
  const { signal } = controller
  let last: { x: number, y: number } | null = null
  const release = () => {
    if (last) hold(false)
    last = null
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !canStart()) return

    last = { x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
    hold(true)
  }, { signal })

  canvas.addEventListener('pointermove', (event) => {
    if (!last) return

    move(event.clientX - last.x, event.clientY - last.y)
    last = { x: event.clientX, y: event.clientY }
  }, { signal })

  canvas.addEventListener('pointerup', release, { signal })
  canvas.addEventListener('pointercancel', release, { signal })

  return () => controller.abort()
}
