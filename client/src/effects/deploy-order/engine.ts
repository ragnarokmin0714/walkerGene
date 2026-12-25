import { COOL, createDeskPen } from '../core/desk'
import { bezier, lengthOf, walk } from '../core/path'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { BOX, footOf, place, sortByNeeds } from './order'
import type { DeployFile, DeployOrderParams } from './types'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

const WIDTH = 341
const [LEFT, RIGHT] = [11, 330]
/** 每個檔案花幾秒；全部做完之後停幾拍再重來 */
const STEP = 0.75
const REST = 3
const DOT = 4.4
/** 還沒輪到、做完了、正在做 */
const BASE = { fills: ['#221f13', '#453c1e', '#8a7434'], line: COOL.gold }
const TOP = { fills: ['#122624', '#1f5654', '#3a9996'], line: COOL.teal }

/** 一條「先有這個才能有那個」的線與往下走的光點；隔了好幾層的沿著左邊繞下去 */
function drawNeed(pen: Pen, [from, to]: readonly [Point, Point], { isFar, time }: { isFar: boolean, time: number }) {
  const { ctx } = pen
  const [[ax, ay], [bx, by]] = [from, to]
  const start: Point = isFar ? [ax + 4, ay + BOX.height] : [ax + BOX.width / 2 + (bx - ax) * 0.12, ay + BOX.height]
  const end: Point = isFar ? [bx, by + 12] : [bx + BOX.width / 2 + (ax - bx) * 0.1, by]
  const share = (time * 0.4 + start[0] * 0.013) % 1
  let dot: Point

  ctx.beginPath()
  ctx.moveTo(...start)

  if (isFar) {
    const corner: Point = [start[0], end[1]]
    const points = [start, corner, end]

    ctx.lineTo(...corner)
    ctx.lineTo(...end)
    dot = walk(points, share * lengthOf(points))
  } else {
    const [bend, turn]: readonly Point[] = [[start[0], start[1] + 12], [end[0], end[1] - 12]]

    ctx.bezierCurveTo(...bend, ...turn, ...end)
    dot = [
      bezier(share, [start[0], bend[0], turn[0], end[0]]),
      bezier(share, [start[1], bend[1], turn[1], end[1]]),
    ]
  }

  ctx.strokeStyle = COOL.link
  ctx.lineWidth = 1.7
  ctx.stroke()
  pen.rect(dot[0] - DOT / 2, dot[1] - DOT / 2, DOT, DOT, '#fff')
}

export default defineSketch<DeployOrderParams>(({ ctx, env, initial, params }) => {
  const { files } = initial
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const order = sortByNeeds(files)
  const { spots, levels } = place(files, order)
  const foot = footOf(levels)
  let time = 0

  /** state：0 還沒輪到、1 做完了、2 正在做 */
  const drawFile = ({ name, suffix = '', isTop }: DeployFile, [x, y]: Point, { rank, state }: { rank: number, state: number }) => {
    const { fills, line } = isTop ? TOP : BASE

    pen.rect(x, y, BOX.width, BOX.height, fills[state])
    pen.box([x, y, BOX.width, BOX.height], { stroke: state ? line : '#2c3b3c', radius: 0, lineWidth: 1.1 })
    pen.text(String(rank), x + 9, y + 16.5, { color: line })
    pen.text(name, x + 22, y + 16.5, { size: 9.8 })
    pen.text(suffix, x + 113, y + 16.5, { size: 8.6, color: COOL.dim, align: 'right', weight: 400 })
  }

  return {
    design: [WIDTH, foot + 41],
    frame: (_, dt) => {
      const { speed = 1, labels: { title = '', count = '{done} / {total}', note = '' } = {} } = params()

      time += dt * speed

      const current = Math.floor(time / STEP % (order.length + REST))

      files.forEach(({ needs = [] }, i) => {
        for (const need of needs) {
          drawNeed(pen, [spots[need], spots[i]], { isFar: levels[i] - levels[need] > 1, time })
        }
      })

      order.forEach((file, i) => {
        drawFile(files[file], spots[file], { rank: i + 1, state: i === current ? 2 : Number(i < current) })
      })

      pen.line([LEFT, foot], [RIGHT, foot], COOL.line)
      pen.text(title, LEFT, foot + 16)
      pen.text(fill(count, { done: Math.min(current, order.length), total: order.length }), RIGHT, foot + 16, {
        color: COOL.teal, align: 'right',
      })
      pen.text(note, LEFT, foot + 32, { size: 8.6, color: COOL.dim, weight: 400 })
    },
  }
})
