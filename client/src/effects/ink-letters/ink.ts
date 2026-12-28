import { createBitmap } from '../core/layer'

/** 一格是幾個 CSS 像素；越小邊緣越利，也越花時間 */
const CELL = 1.5
/** 墨水的顏色 */
const INK = [23, 24, 27] as const

/**
 * 會黏在一起的墨滴：每一滴在格子上加一團濃度，濃度夠的地方就是墨。
 * 兩滴靠近時濃度疊起來，中間就會牽出一條，不必另外判斷誰碰到誰。
 */
export function createInk() {
  let [columns, rows] = [0, 0]
  let density = new Float32Array(0)
  let bitmap: ReturnType<typeof createBitmap> | null = null

  return {
    begin: (width: number, height: number) => {
      const [nextColumns, nextRows] = [Math.ceil(width / CELL), Math.ceil(height / CELL)]

      if (nextColumns !== columns || nextRows !== rows) {
        columns = nextColumns
        rows = nextRows
        density = new Float32Array(columns * rows)
        bitmap = createBitmap(columns, rows)
      }
      density.fill(0)
    },
    /** 加一滴；radius 是單獨一滴看起來的大小 */
    add: (x: number, y: number, radius: number) => {
      const [cx, cy, reach] = [x / CELL, y / CELL, radius / CELL * 1.9]
      const [left, right] = [Math.max(0, Math.ceil(cx - reach)), Math.min(columns - 1, Math.floor(cx + reach))]
      const [top, bottom] = [Math.max(0, Math.ceil(cy - reach)), Math.min(rows - 1, Math.floor(cy + reach))]
      const limit = reach * reach

      for (let row = top; row <= bottom; row++) {
        for (let column = left; column <= right; column++) {
          const far = ((column - cx) ** 2 + (row - cy) ** 2) / limit

          if (far < 1) density[row * columns + column] += (1 - far) * (1 - far)
        }
      }
    },
    paint: (): CanvasImageSource => {
      if (!bitmap) throw new Error('先呼叫 begin 才能畫')

      return bitmap((i, pixels, at) => {
        pixels[at] = INK[0]
        pixels[at + 1] = INK[1]
        pixels[at + 2] = INK[2]
        // 0.52 是單獨一滴在半徑上的濃度
        pixels[at + 3] = (density[i] - 0.42) * 1100
      })
    },
  }
}
