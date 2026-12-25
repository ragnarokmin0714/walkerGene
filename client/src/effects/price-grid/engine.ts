import { COOL, createDeskPen, turnOf } from '../core/desk'
import { clamp, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker, warmUp } from '../core/ticker'
import { createStock, HISTORY, priceCall } from './option'
import type { PriceGridParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [321, 311] as const
const [LEFT, RIGHT] = [11, 310]
/** 履約價是現價的幾倍，離到期還有幾天 */
const STRIKES = [0.86, 0.91, 0.95, 1, 1.05, 1.1, 1.16]
const DAYS = [7, 30, 60, 90, 180, 365]
const CELL = { x: 73, y: 30, width: 39.5, height: 25.9 }
/** 價格到現價的幾成時，格子的顏色最亮 */
const FULL = 0.24
const COLOR = [[24, 38, 52], [88, 128, 172]] as const
const CHOSEN = { fill: '#a9c0d4', text: '#0b1216' }
/** 每隔幾秒框下一格；一次跳過幾格，才會到處跳而不是一格一格走 */
const HOP = 0.8
const STRIDE = 17
/** 先跑幾天，讓起伏大小有足夠的紀錄 */
const WARM_UP = 330
const DAY_SECONDS = 1 / 7
const START = 905
/** 起伏大小那張小圖 */
const CHART = { x: 12, width: 297, top: 254, floor: 288, height: 34 }

const short = (value: number): string => (value >= 100 ? String(Math.round(value)) : value.toFixed(1))

const tint = (share: number): string => {
  const depth = clamp(share) ** 0.6

  return `rgb(${COLOR[0].map((channel, i) => mix(channel, COLOR[1][i], depth)).join(',')})`
}

export default defineSketch<PriceGridParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const stock = createStock(createRandom(initial.seed ?? 12), START)
  const advance = createTicker(DAY_SECONDS, stock.nextDay)
  let time = 0

  warmUp(WARM_UP, stock.nextDay)

  /** 一格一個價格；回傳被框到的那一格 */
  const drawCells = (chosen: number) => {
    const { price, volatility } = stock.now()
    let picked = { strike: 0, days: 0, delta: 0 }

    STRIKES.forEach((share, row) => {
      const strike = Math.round(price * share)
      const y = CELL.y + row * CELL.height

      pen.text(strike.toLocaleString('en-US'), LEFT, y + 16.5, { size: 9.6, color: share === 1 ? COOL.gold : COOL.text })

      DAYS.forEach((days, column) => {
        const { value, delta } = priceCall(price, strike, days / 365, volatility)
        const isChosen = row * DAYS.length + column === chosen
        const x = CELL.x + column * CELL.width

        pen.rect(
          x + 0.8, y + 0.8, CELL.width - 1.6, CELL.height - 1.6,
          isChosen ? CHOSEN.fill : tint(value / (price * FULL)),
        )
        pen.text(short(value), x + CELL.width - 6, y + 16.5, {
          color: isChosen ? CHOSEN.text : COOL.text, align: 'right',
        })
        if (isChosen) picked = { strike, days, delta }
      })
    })

    return picked
  }

  /** 最近八十天的起伏大小 */
  const drawVolatility = () => {
    const { volatilities } = stock
    const low = Math.min(...volatilities) * 0.8
    const high = Math.max(...volatilities)
    const points = volatilities.map((value, i): Point => [
      CHART.x + i / (HISTORY - 1) * CHART.width,
      CHART.floor - (value - low) / (high - low) * CHART.height,
    ])

    pen.area([...points, [CHART.x + CHART.width, CHART.floor + 2], [CHART.x, CHART.floor + 2]], 'rgba(79,208,204,.24)')
    pen.poly(points, COOL.teal, 2)
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()
      const { strike = '', days = '{days}', picked = '', delta = '', volatility = '', note = '' } = labels
      const quiet = { size: 8.2, color: COOL.dim, weight: 400 }

      time += dt * speed
      advance(dt * speed)

      pen.text(strike, LEFT, 18, quiet)
      DAYS.forEach((day, column) => {
        pen.text(fill(days, { days: day }), CELL.x + (column + 1) * CELL.width - 6, 18, { ...quiet, align: 'right' })
      })
      pen.line([LEFT, 25], [RIGHT, 25], COOL.line)

      const cell = drawCells(turnOf(time, HOP, 997) * STRIDE % (STRIKES.length * DAYS.length))

      pen.text(fill(picked, { strike: cell.strike.toLocaleString('en-US'), days: cell.days }), LEFT, 230, { size: 9.6 })
      pen.text(fill(delta, { delta: cell.delta.toFixed(2) }), RIGHT, 230, { size: 9.6, color: COOL.blue, align: 'right' })
      pen.text(volatility, LEFT, 246, quiet)
      pen.text(`${(stock.now().volatility * 100).toFixed(1)}%`, RIGHT, 246, { ...quiet, size: 8.6, align: 'right' })
      drawVolatility()
      pen.text(note, LEFT, 304, { ...quiet, size: 8.6 })
    },
  }
})
