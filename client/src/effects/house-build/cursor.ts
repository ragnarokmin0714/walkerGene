import type { Lens } from './camera'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

const WHITE = '#fff'
const AXIS_WHITE = '#e9ecef'
const AXIS_COLORS = ['#ff5a52', '#6fdc5c', '#5c8dff'] as const
const AXIS_NAMES = ['X', 'Y', 'Z'] as const
/** 座標軸圖示離左下角多遠 */
const ICON = { left: 45, bottom: 39 }

/** 三個座標軸在畫面上指向哪裡 */
const axes = ({ right, up }: Lens): Point[] => [0, 1, 2].map((i) => [right[i], -up[i]])

/** 十字游標；立體場景裡的十字會順著座標軸轉 */
export function drawCross(pen: Pen, [x, y]: Point, lens?: Lens) {
  if (lens) {
    axes(lens).forEach(([dx, dy], i) => {
      // 高度只往上畫一半
      const back = i === 2 ? 0 : 40

      pen.line([x - dx * back, y - dy * back], [x + dx * 40, y + dy * 40], AXIS_COLORS[i], 1.3)
    })
  } else {
    pen.line([x - 34, y], [x - 4, y], WHITE)
    pen.line([x + 4, y], [x + 34, y], WHITE)
    pen.line([x, y - 34], [x, y - 4], WHITE)
    pen.line([x, y + 4], [x, y + 34], WHITE)
  }

  pen.box([x - 3.5, y - 3.5, 7, 7], { stroke: WHITE, radius: 0, lineWidth: 1.1 })
}

/** 游標旁邊的名字，以及正在畫的長度 */
export function drawTag(pen: Pen, [x, y]: Point, name: string, note: string) {
  const { ctx } = pen
  const measure = (text: string, style: string) => {
    ctx.font = `${style} ${pen.font}`

    return ctx.measureText(text).width
  }
  let left = x + 9

  if (name) {
    const width = measure(name, '600 12px') + 10

    pen.rect(left, y + 9, width, 15, '#e8705a')
    pen.text(name, left + 5, y + 20.6, { size: 12, weight: 600 })
    left += width + 3
  }

  if (!note) return

  pen.rect(left, y + 9, measure(note, '400 11.5px') + 12, 15, '#3a424c')
  pen.text(note, left + 6, y + 20.4, { size: 11.5 })
}

/** 左下角的座標軸 */
export function drawAxes(pen: Pen, height: number, font: string, lens?: Lens) {
  const [x, y] = [ICON.left, height - ICON.bottom]
  const directions: Point[] = lens ? axes(lens) : [[1, 0], [0, -1]]

  directions.forEach(([dx, dy], i) => {
    const color = lens ? AXIS_COLORS[i] : AXIS_WHITE

    pen.line([x, y], [x + dx * 36, y + dy * 36], color, 1.4)
    // 正對著觀眾的那一軸太短，不寫名字
    if (Math.hypot(dx, dy) <= 0.25) return

    pen.text(AXIS_NAMES[i], x + dx * 45, y + dy * 45 + 4, { size: 12, color, align: 'center', font })
  })
  if (!lens) pen.box([x - 4, y - 4, 8, 8], { stroke: AXIS_WHITE, radius: 0 })
}
