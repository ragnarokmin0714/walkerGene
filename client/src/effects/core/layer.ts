import { get2d } from './context'

/**
 * 先畫在另一張畫布上、之後整張貼上的圖層；適合畫起來很花時間又不常變的部分。
 * 只有 key 或解析度變了才重畫，單位和特效的設計稿相同。
 */
export function createLayer(width: number, height: number) {
  const canvas = document.createElement('canvas')
  const ctx = get2d(canvas)
  let last: string | null = null

  return (key: string | number, ratio: number, paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
    const current = `${key}@${ratio}`

    if (current !== last) {
      last = current
      canvas.width = Math.ceil(width * ratio)
      canvas.height = Math.ceil(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      paint(ctx)
    }

    return canvas
  }
}

/** 一格一個像素的小圖，用來把一大片數字變成顏色；color 依序寫入紅、綠、藍、透明度（0 到 255） */
export function createBitmap(columns: number, rows: number) {
  const canvas = document.createElement('canvas')

  canvas.width = columns
  canvas.height = rows

  const ctx = get2d(canvas)
  const image = ctx.createImageData(columns, rows)

  return (color: (index: number, pixels: Uint8ClampedArray, at: number) => void): HTMLCanvasElement => {
    for (let i = 0; i < columns * rows; i++) color(i, image.data, i * 4)
    ctx.putImageData(image, 0, 0)

    return canvas
  }
}
