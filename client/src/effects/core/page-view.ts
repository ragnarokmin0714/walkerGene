/** 貼在畫面上不動的畫布，現在對到整頁的哪一段；單位是 CSS 像素 */
export interface PageView {
  /** 畫布上緣距離頁面上緣多遠 */
  top: number
  /** 整頁多高 */
  height: number
}

const pageOf = (canvas: HTMLCanvasElement): Element => canvas.closest('main') ?? document.body

/** 整頁裡符合 selector 的東西 */
export const findOnPage = (canvas: HTMLCanvasElement, selector: string): Element[] => Array.from(pageOf(canvas).querySelectorAll(selector))

/** 這些東西在整頁裡各佔哪一塊；座標和 PageView 一樣，從頁面的左上角算起 */
export function pageBoxes(canvas: HTMLCanvasElement, elements: readonly Element[]): DOMRect[] {
  const { left, top } = pageOf(canvas).getBoundingClientRect()

  return elements.map((element) => {
    const box = element.getBoundingClientRect()

    return new DOMRect(box.left - left, box.top - top, box.width, box.height)
  })
}

/** 頁面的高度變了就執行一次，例如打開一段答案；回傳取消函式 */
export function watchPage(canvas: HTMLCanvasElement, run: () => void): () => void {
  const observer = new ResizeObserver(run)

  observer.observe(pageOf(canvas))

  return () => observer.disconnect()
}

/** 跟著捲動的背景用：畫布只有一個畫面大，內容照整頁的座標畫 */
export function createPageView(canvas: HTMLCanvasElement): () => PageView {
  const page = pageOf(canvas)

  return () => {
    const { top, height } = page.getBoundingClientRect()

    return { top: canvas.getBoundingClientRect().top - top, height }
  }
}
