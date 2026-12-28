import { COOL, createDeskPen } from '../core/desk'
import { clamp, ease, mix } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker } from '../core/ticker'
import { createBooks, LEVELS, nearest, payoff, type Book } from './model'
import type { PayoffMatrixParams } from './types'

const WIDTH = 384
const GRID = { left: 48, top: 26, cell: 40, height: 48, gap: 12 }
const RIGHT = GRID.left + LEVELS.length * GRID.cell
/** 現在的位置，上下各畫多長 */
const TICK = 13
/** 每隔幾秒加一注；剛加的那一列亮幾秒 */
const EVERY = 1.6
const FRESH = 0.7
/** 數字和顏色花多久追上新的值 */
const CATCH_UP = 0.18
/** 賺賠多少時顏色最深 */
const FULL = 420
const EVEN = [27, 34, 44] as const
const GAIN = [22, 128, 84] as const
const LOSS = [196, 44, 62] as const

const signed = (value: number): string => `${value < 0 ? '-' : '+'}${Math.abs(Math.round(value))}`

const tint = (value: number): string => {
  const depth = clamp(Math.abs(value) / FULL) ** 0.6
  const to = value < 0 ? LOSS : GAIN

  return `rgb(${EVEN.map((channel, i) => Math.round(mix(channel, to[i], depth))).join(',')})`
}

export default defineSketch<PayoffMatrixParams>(({ ctx, env, initial, params }) => {
  const names = initial.names.slice(0, 5)
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const { books, place, advance } = createBooks(createRandom(initial.seed ?? 9), names.length)
  const tick = createTicker(EVERY, place)
  /** 畫面上的數字，最後一列是全部加起來；慢慢追上真正的值 */
  const shown = Array.from({ length: names.length + 1 }, () => LEVELS.map(() => 0))
  const totalTop = GRID.top + names.length * GRID.height + GRID.gap
  const height = totalTop + GRID.height + 44

  const catchUp = (dt: number, isNow: boolean) => {
    LEVELS.forEach((level, column) => {
      const values = books.map(({ bets }) => payoff(bets, level))

      ;[...values, values.reduce((sum, value) => sum + value, 0)].forEach((value, row) => {
        shown[row][column] = isNow ? value : ease(shown[row][column], value, dt, CATCH_UP)
      })
    })
  }

  const drawRow = (row: number, y: number) => {
    shown[row].forEach((value, column) => {
      const x = GRID.left + column * GRID.cell

      pen.rect(x + 1, y + 1, GRID.cell - 2, GRID.height - 2, tint(value))
      pen.text(signed(value), x + GRID.cell / 2, y + GRID.height / 2 + 3.4, { align: 'center', size: 10 })
    })
  }

  const drawNow = (value: number, y: number) =>
    pen.text(signed(value), WIDTH, y + GRID.height / 2 + 4, { size: 12, align: 'right', weight: 800, color: value < 0 ? COOL.red : COOL.green })

  /** 白框是最近的結局，白線是現在的位置 */
  const drawCursor = ({ now, fresh }: Book, y: number) => {
    const x = GRID.left + (nearest(now) + 0.5) * GRID.cell
    const at = clamp(GRID.left + ((now - LEVELS[0]) / 0.5 + 0.5) * GRID.cell, GRID.left + 2, RIGHT - 2)

    if (fresh < FRESH) {
      pen.rect(GRID.left, y, RIGHT - GRID.left, GRID.height, `rgba(255,255,255,${0.22 * (1 - fresh / FRESH)})`)
      pen.box([GRID.left, y, RIGHT - GRID.left, GRID.height], { stroke: translucent(COOL.gold, 1 - fresh / FRESH), radius: 0 })
    }

    pen.box([x - GRID.cell / 2 + 0.5, y + 0.5, GRID.cell - 1, GRID.height - 1], { stroke: '#ffffff', radius: 0, lineWidth: 1.4 })
    // 中間留給數字
    pen.rect(at - 1.2, y - 1, 2.4, TICK, '#ffffff')
    pen.rect(at - 1.2, y + GRID.height + 1 - TICK, 2.4, TICK, '#ffffff')
    pen.rect(at - 4, y - 1, 8, 1.8, '#ffffff')
    pen.rect(at - 4, y + GRID.height - 0.8, 8, 1.8, '#ffffff')
  }

  catchUp(0, true)

  return {
    design: [WIDTH, height],
    frame: ({ still }, dt) => {
      const { speed = 1, sway = 1, labels = {} } = params()
      const { down = '', same = '', up = '', now = '', total = '', worst = '{value}', best = '{value}', note = '' } = labels
      const heading = { size: 8.6, color: COOL.dim }

      tick(dt * speed)
      advance(dt * speed, sway)
      catchUp(dt, still)

      pen.text(down, GRID.left, 16, heading)
      pen.text(same, (GRID.left + RIGHT) / 2, 16, { ...heading, align: 'center' })
      pen.text(up, RIGHT, 16, { ...heading, align: 'right' })
      pen.text(now, WIDTH, 16, { ...heading, align: 'right' })

      books.forEach((book, row) => {
        const y = GRID.top + row * GRID.height

        pen.text(names[row], 0, y + GRID.height / 2 + 4, { size: 11 })
        drawRow(row, y)
        drawCursor(book, y)
        drawNow(payoff(book.bets, LEVELS[nearest(book.now)]), y)
      })

      pen.text(total, 0, totalTop + GRID.height / 2 + 4, { size: 11, color: COOL.gold })
      drawRow(names.length, totalTop)
      drawNow(books.reduce((sum, { bets, now: at }) => sum + payoff(bets, LEVELS[nearest(at)]), 0), totalTop)

      const sums = shown[names.length]
      const y = totalTop + GRID.height + 18

      pen.text(fill(worst, { value: signed(Math.min(...sums)) }), GRID.left, y, { color: COOL.red })
      pen.text(fill(best, { value: signed(Math.max(...sums)) }), RIGHT, y, { color: COOL.green, align: 'right' })
      pen.text(note, GRID.left, y + 17, heading)
    },
  }
})
