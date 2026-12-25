import { COOL, createDeskPen, turnOf } from '../core/desk'
import { lengthOf, walk } from '../core/path'
import { defineSketch } from '../core/sketch'
import type { ClassBox, ClassDiagramParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [260, 262] as const
const WIDTH = 108
const HEAD = 19
const ROW = 16
/** 每隔幾秒輪到下一個方塊 */
const HOP = 1.3
/** 光點一秒走過整條線的幾成 */
const PACE = 0.32
const DOT = 4.6

const heightOf = ({ fields }: ClassBox): number => HEAD + fields.length * ROW + 2

/** 兩個方塊之間的線：上下排的直直連，左右排的在中間轉兩次彎 */
function route(from: ClassBox, to: ClassBox): Point[] {
  const [[ax, ay], [bx, by]] = [from.at, to.at]

  if (Math.abs(ax - bx) < WIDTH) {
    const [upper, lower] = ay < by ? [from, to] : [to, from]
    const x = (Math.max(ax, bx) + Math.min(ax, bx) + WIDTH) / 2
    const line: Point[] = [[x, upper.at[1] + heightOf(upper)], [x, lower.at[1]]]

    return ay < by ? line : line.reverse()
  }

  const [start, end] = ax < bx ? [ax + WIDTH, bx] : [ax, bx + WIDTH]
  const middle = (start + end) / 2
  const [startY, endY] = [ay + heightOf(from) / 2, by + heightOf(to) / 2]

  return [[start, startY], [middle, startY], [middle, endY], [end, endY]]
}

export default defineSketch<ClassDiagramParams>(({ ctx, env, params }) => {
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  let time = 0

  const drawLink = (points: readonly Point[], phase: number) => {
    pen.poly(points, COOL.link, 2.4)

    for (const offset of [0, 0.5]) {
      const [x, y] = walk(points, (time * PACE + offset + phase) % 1 * lengthOf(points))

      pen.rect(x - DOT / 2, y - DOT / 2, DOT, DOT, '#fff')
    }
  }

  const drawBox = (box: ClassBox, isChosen: boolean) => {
    const { name, at: [x, y], fields } = box

    pen.rect(x, y, WIDTH, heightOf(box), '#0a1012')
    pen.rect(x, y, WIDTH, HEAD, isChosen ? '#2a6d6b' : '#16302f')
    pen.box([x, y, WIDTH, heightOf(box)], { stroke: isChosen ? COOL.teal : '#2c4244', radius: 0 })
    pen.text(name, x + 7, y + 13)

    fields.forEach(([field, type], i) => {
      pen.text(field, x + 7, y + 31 + i * ROW, { size: 8.8, color: '#d5dcde', weight: 400 })
      pen.text(type, x + 102, y + 31 + i * ROW, { size: 8.8, color: COOL.teal, align: 'right', weight: 400 })
    })
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { boxes, links = [], notes: [title, detail] = ['', ''], speed = 1 } = params()

      time += dt * speed
      links.forEach(([from, to], i) => drawLink(route(boxes[from], boxes[to]), i * 0.2))
      boxes.forEach((box, i) => drawBox(box, i === turnOf(time, HOP, boxes.length)))
      pen.text(title, 11, 235, { size: 9.6 })
      pen.text(detail, 11, 251, { size: 8.6, color: COOL.dim, weight: 400 })
    },
  }
})
