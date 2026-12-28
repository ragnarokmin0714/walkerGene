import { COOL, createDeskPen } from '../core/desk'
import { clamp, mix, smooth } from '../core/math'
import { lengthOf, walk } from '../core/path'
import { translucent } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { columnAt, createTimeline, totalOf, type Moment } from './timeline'
import type { BlockColumn, BlockStreamParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [400, 356] as const
/** 最左邊那根的位置，以及每根多寬、隔多遠 */
const COLUMN = { x: 8, width: 24, pitch: 28 }
const ACROSS = 14
const FLOOR = 292
const TALLEST = 186
const PIPE_Y = 26
/** 吊牌輪流掛在三個高度 */
const LANES = [38, 56, 74]
const TAG_HEIGHT = 14
const LEGEND = { top: 326, height: 15, columns: 4 }
const PIPE = '#6fa8dc'

export default defineSketch<BlockStreamParams>(({ ctx, env, initial, params }) => {
  const { columns, layers, tags = [] } = initial
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const timeline = createTimeline(columns)
  const highest = Math.max(1, ...columns.map(totalOf))
  const block = Math.min(9, TALLEST / highest)
  /** 每一根由下往上，每一塊是第幾層 */
  const stacks = columns.map(({ blocks }) => blocks.flatMap((count, layer) => Array<number>(count).fill(layer)))
  let time = 0

  const drawBlock = (x: number, y: number, layer: number) => {
    pen.rect(x, y, COLUMN.width, Math.max(0.8, block - 1), layers[layer].color)
    pen.rect(x, y, COLUMN.width, Math.min(1, block / 4), 'rgba(255,255,255,.28)')
  }

  /** 一根柱子；filled 不到 1 的時候，下一塊正在往下掉 */
  const drawColumn = ({ name, note }: BlockColumn, stack: readonly number[], x: number, filled: number) => {
    const landed = Math.floor(filled * stack.length)
    const top = FLOOR - landed * block

    for (let i = 0; i < landed; i++) drawBlock(x, FLOOR - (i + 1) * block, stack[i])

    if (landed < stack.length) {
      drawBlock(x, mix(PIPE_Y + 8, top - block, (filled * stack.length % 1) ** 2), stack[landed])
      pen.rect(x, top, COLUMN.width, block, 'rgba(255,255,255,.5)')
    }

    pen.text(name, x + COLUMN.width / 2, FLOOR + 12, { size: 7.6, color: COOL.dim, align: 'center', weight: 400 })
    if (note && filled >= 1 && stack.length) {
      pen.text(note, x + COLUMN.width / 2, top - 4, { size: 8.6, align: 'center' })
    }
  }

  /** 吊牌掛在上面，細線往下接到它說的那一層 */
  const drawTags = (column: number, x: number, alpha: number) => {
    const hung = tags.map((tag, i) => ({ ...tag, y: LANES[i % LANES.length] })).filter((tag) => tag.column === column)
    const middle = x + COLUMN.width / 2

    ctx.globalAlpha = alpha

    for (const { layer, y } of hung) {
      const before = stacks[column].indexOf(layer)
      const count = columns[column].blocks[layer]
      const [bottom, height] = [FLOOR - before * block, count * block]

      pen.box([x - 1.5, bottom - height - 0.5, COLUMN.width + 3, height + 1], { stroke: '#ffffff', radius: 1, lineWidth: 1.4 })
      pen.line([middle, y + TAG_HEIGHT], [middle, FLOOR - stacks[column].length * block - 14], translucent(layers[layer].color, 0.8))
    }

    // 牌子最後才畫，才不會被別張牌的線劃過去
    for (const { layer, text, y } of hung) {
      ctx.font = `600 8.8px ${env.fonts.mono}`

      const width = ctx.measureText(text).width + 10
      const left = clamp(middle - width / 2, 0, DESIGN[0] - width)

      pen.box([left, y, width, TAG_HEIGHT], { fill: '#0b1216', stroke: layers[layer].color, radius: 2 })
      pen.text(text, left + 5, y + 10.2, { size: 8.8 })
    }

    ctx.globalAlpha = 1
  }

  /** 管子從右邊接到最左邊那根的上面，光點沿著它跑 */
  const drawPipe = (isBusy: boolean) => {
    const center = COLUMN.x + COLUMN.width / 2
    const path: Point[] = [[DESIGN[0], PIPE_Y - 6], [center, PIPE_Y - 6], [center, PIPE_Y + 6]]
    const length = lengthOf(path)

    pen.poly(path, translucent(PIPE, 0.35), 5)
    pen.poly(path, PIPE, 1.6)
    pen.rect(center - 7, PIPE_Y + 5, 14, 2.4, PIPE)
    if (!isBusy) return

    for (let i = 0; i < 6; i++) {
      const [x, y] = walk(path, (time * 210 + i * length / 6) % length)

      pen.glow(x, y, 8, '#d8ecff', 0.9)
    }
  }

  const drawLegend = () => {
    layers.forEach(({ name, color }, i) => {
      const x = COLUMN.x + i % LEGEND.columns * 98
      const y = LEGEND.top + Math.floor(i / LEGEND.columns) * LEGEND.height

      pen.rect(x, y - 7, 8, 8, color)
      pen.text(name, x + 13, y, { size: 8.8, color: COOL.dim })
    })
  }

  const drawStream = ({ turn, filled, pushed }: Moment) => {
    const shift = smooth(clamp(pushed))

    for (let back = 0; back <= ACROSS; back++) {
      const at = columnAt(columns, turn - back)
      const x = COLUMN.x + (back + shift) * COLUMN.pitch
      const alpha = clamp((DESIGN[0] - x) / COLUMN.width)

      if (at === null || alpha <= 0) continue

      ctx.globalAlpha = alpha
      drawColumn(columns[at], stacks[at], x, back ? 1 : filled)
      ctx.globalAlpha = 1
      if (back || filled >= 1) drawTags(at, x, alpha)
    }

    pen.box([COLUMN.x - 3, FLOOR - TALLEST - 6, COLUMN.width + 6, TALLEST + 8], {
      stroke: translucent(COOL.gold, 0.55 * (1 - shift)), radius: 2,
    })
  }

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const { speed = 1, title = '' } = params()

      time += dt * speed
      timeline.advance(dt * speed)

      const moment = still ? { turn: columns.length, filled: 1, pushed: 0 } : timeline.at()

      pen.line([0, FLOOR + 1], [DESIGN[0], FLOOR + 1], COOL.line)
      drawPipe(moment.filled < 1)
      drawStream(moment)
      pen.text(title, DESIGN[0], 12, { color: COOL.dim, align: 'right' })
      drawLegend()
    },
  }
})
