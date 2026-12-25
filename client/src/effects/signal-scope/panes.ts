import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

/** 左上角的座標與寬高 */
export type Area = readonly [x: number, y: number, width: number, height: number]

export const TEAL = '#5fe3c4'
export const WHITE = '#eaf4ff'
export const teal = (alpha: number) => `rgba(95,227,196,${alpha})`

const TITLE = 17
/** 邊框由外到內三層：光暈、藍、最亮的中線 */
const BORDER = [['rgba(63,141,255,.22)', 9], ['#3f8dff', 3.6], ['#c3e2ff', 1.1]] as const

/** 左邊上下兩格、右邊一格，共用中間的邊框 */
export function layout(width: number, height: number) {
  const middle = Math.round(width * 0.5)
  const split = Math.round(height * 0.62)

  return {
    middle,
    split,
    sweep: [0, 0, middle, split],
    wave: [0, split, middle, height - split],
    bearing: [middle, 0, width - middle, height],
  } satisfies Record<string, Area | number>
}

/** 標題置中，下面一條細線；回傳標題以外的範圍 */
export function drawTitle(pen: Pen, [x, y, width, height]: Area, title?: string): Area {
  if (!title) return [x, y, width, height]

  pen.text(title, x + width / 2, y + 14.5, { align: 'center', weight: 800, size: 9, color: WHITE })
  pen.line([x + 8, y + TITLE + 2.5], [x + width - 8, y + TITLE + 2.5], teal(0.35))

  return [x, y + TITLE, width, height - TITLE]
}

export function drawPanel({ ctx }: Pen, width: number, height: number) {
  const fill = ctx.createLinearGradient(0, 0, 0, height)

  fill.addColorStop(0, '#071350')
  fill.addColorStop(1, '#030823')
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, width, height)
}

export function drawBorders(pen: Pen, width: number, height: number, { middle, split }: ReturnType<typeof layout>) {
  const lines: readonly (readonly [Point, Point])[] = [[[middle, 0], [middle, height]], [[0, split], [middle, split]]]

  for (const [color, size] of BORDER) {
    for (const [from, to] of lines) pen.line(from, to, color, size)
    pen.ctx.strokeStyle = color
    pen.ctx.lineWidth = size
    pen.ctx.strokeRect(2, 2, width - 4, height - 4)
  }
}

/** 老筆電的液晶：像素之間有一層很淡的格線。用實際像素畫，才不會糊掉 */
export function createLcd(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement('canvas')
  let size = 0
  let pattern: CanvasPattern | null = null

  return (ratio: number) => {
    const next = Math.max(2, Math.round(ratio * 1.6))

    if (next !== size) {
      size = next
      tile.width = size
      tile.height = size

      const brush = tile.getContext('2d')

      if (brush) {
        brush.fillStyle = 'rgba(2,6,30,.2)'
        brush.fillRect(0, size - 1, size, 1)
        brush.fillRect(size - 1, 0, 1, size)
      }

      pattern = ctx.createPattern(tile, 'repeat')
    }

    if (!pattern) return

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  }
}
