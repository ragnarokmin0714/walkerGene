import { createDeskPen, signedPercent, WARM } from '../core/desk'
import { clamp } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createSlide } from '../core/slide'
import { createTicker, warmUp } from '../core/ticker'
import { createQuotes, type Quote } from './quotes'
import type { RankTableParams } from './types'
import type { Point } from '../core/types'

const WIDTH = 374
const ROW = { first: 22, height: 33.4 }
/** 價格、漲跌幅兩個底色塊，以及走勢線 */
const PRICE = { x: 126, width: 64 }
const CHANGE = { x: 196, width: 56 }
const CELL = { top: 6, height: 20, pad: 4 }
const SPARK = { x: 262, top: 7, width: 74, height: 19 }
const TICK = 1 / 16
/** 每隔多久更新一次畫面上的數字；每次大約一半的列會換 */
const REFRESH = 0.22
/** 數字更新幾次才重排一次名次；每次都重排的話，一半的時間都有兩列疊在一起 */
const SORT_EVERY = 4
const SLIDE_SECONDS = 0.45
const RULE = '#1e1711'

interface Row {
  quote: Quote
  /** 畫面上的價格與漲跌幅，比真正的慢一點 */
  price: number
  change: number
  previous: number
  /** 剛剛變高是 1、變低是 -1、沒變是 0 */
  flash: number
  y: ReturnType<typeof createSlide>
}

export default defineSketch<RankTableParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 21)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const { quotes, tick, warmUp: steps } = createQuotes(random, initial.items)
  const rows: Row[] = []
  let refreshes = 0

  /** 把畫面上的數字更新成最新的，每隔幾次照漲跌幅重新排隊 */
  const refresh = () => {
    for (const row of rows) {
      const { price, previous } = row.quote
      const isDue = previous !== row.previous || random.next() < 0.5

      row.flash = isDue ? Math.sign(price - row.price) : 0
      if (isDue) Object.assign(row, { price, previous, change: price / previous - 1 })
    }

    if (refreshes++ % SORT_EVERY) return

    [...rows].sort((a, b) => b.change - a.change).forEach(({ y }, i) => y.moveTo(ROW.first + i * ROW.height))
  }

  warmUp(steps, tick)
  quotes.forEach((quote, i) => {
    const { price, previous } = quote

    rows.push({
      quote, price, previous, change: price / previous - 1, flash: 0,
      y: createSlide(ROW.first + i * ROW.height, SLIDE_SECONDS),
    })
  })
  refresh()

  const advanceQuotes = createTicker(TICK, tick)
  const advanceTable = createTicker(REFRESH, refresh)

  const drawSpark = ({ quote: { history, price } }: Row, y: number, color: string) => {
    const values = [...history.slice(1), price]
    const low = Math.min(...values)
    const span = Math.max(...values) - low || 1
    const points = values.map((value, i): Point => [
      SPARK.x + i / (values.length - 1) * SPARK.width,
      y + SPARK.top + (1 - (value - low) / span) * SPARK.height,
    ])

    pen.poly(points, color, 1.4)
    pen.disc(...points[points.length - 1], 2.2, '#fff')
  }

  const drawRow = (row: Row, y: number, isMine: boolean) => {
    const { quote: { name }, price, change, flash } = row
    const isUp = change >= 0
    const color = isUp ? WARM.green : WARM.red
    const cell = ({ x, width }: typeof PRICE, fill: string) =>
      pen.box([x, y + CELL.top, width, CELL.height], { fill, radius: 2 })

    // 滑動時會經過別列，先把底下的擦掉，兩列的字才不會疊在一起
    ctx.clearRect(0, y, WIDTH, ROW.height)
    if (isMine) pen.rect(0, y + 1, 3, 30, WARM.amber)
    pen.text(name, 13, y + 21, { size: 13.4, font: env.fonts.sans, color: isMine ? WARM.amber : WARM.text })
    if (flash) cell(PRICE, translucent(flash > 0 ? WARM.green : WARM.red, 0.21))
    cell(CHANGE, translucent(color, clamp(0.22 + Math.abs(change) * 13, 0.2, 0.62)))
    pen.text(price.toFixed(2), PRICE.x + PRICE.width - CELL.pad, y + 20, { size: 11.4, align: 'right', weight: 400 })
    pen.text(signedPercent(change * 100), CHANGE.x + CHANGE.width - CELL.pad, y + 20, {
      size: 11.4, color: isUp ? '#8ff0b6' : '#ffa3ab', align: 'right', weight: 400,
    })
    drawSpark(row, y, color)
    pen.line([0, y + ROW.height - 0.5], [WIDTH, y + ROW.height - 0.5], RULE)
  }

  return {
    design: [WIDTH, ROW.first + rows.length * ROW.height],
    frame: ({ still }, dt) => {
      const { speed = 1, mine, labels: { price = '', change = '', recent = '' } = {} } = params()
      const heading = { size: 8.6, color: WARM.dim, align: 'right', weight: 400 } as const

      advanceQuotes(dt * speed)
      advanceTable(dt * speed)
      pen.text(price, PRICE.x + PRICE.width - CELL.pad, 17, heading)
      pen.text(change, CHANGE.x + CHANGE.width - CELL.pad, 17, heading)
      pen.text(recent, 360, 17, heading)

      for (const row of rows) {
        row.y.advance(dt)
        drawRow(row, row.y.at(still), row.quote.name === mine)
      }
    },
  }
})
