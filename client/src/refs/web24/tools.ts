import createHeat from '@/effects/book-heat/engine'
import createCandles from '@/effects/candles/engine'
import type { EffectInstance } from '@/effects/core/types'
import createLuck from '@/effects/drop-histogram/engine'
import createSurface from '@/effects/fit-surface/engine'
import createTraining from '@/effects/ghost-paths/engine'
import createIdeas from '@/effects/glow-area/engine'
import createSizing from '@/effects/long-short/engine'
import createPrices from '@/effects/minute-wall/engine'
import createForecast from '@/effects/news-bend/engine'
import createBacktest from '@/effects/pair-sweep/engine'
import createResearch from '@/effects/share-bars/engine'
import createSkills from '@/effects/signal-grid/engine'
import createOrders from '@/effects/typewriter/engine'
import texts from '../../../messages/exhibits/en.json'
import { mount } from '../kit'

export interface Tool {
  name: string
  job: string
  /** 終端機裡打的那一句 */
  prompt: string
  /** 執行紀錄：動作與內容 */
  log: readonly (readonly [string, string])[]
  /** 接近正方形的圖；放進扁的小格子時只露出中間 */
  isSquare?: true
  /** 小格子不寫字，大畫面才寫 */
  start: (canvas: HTMLCanvasElement, isBig: boolean) => Promise<Pick<EffectInstance<never>, 'destroy'> | null>
}

const { before, after, short, long, swing, skew, surface } = texts.fitSurface.captions
const NAMES = ['north', 'river', 'stone', 'cloud', 'ember', 'maple', 'frost', 'tide']
const ORDERS = ['{"tool":"get_account"}', '{"paper":true,"cash":"10000.00"}', '{"tool":"get_quote","symbol":"COIN"}', '{"tool":"place_order","side":"buy","qty":"0.0144"}', '{"status":"filled"}']

/** 第一個只出現在大畫面上，其他十二個各有一格 */
export const TOOLS: readonly Tool[] = [
  {
    name: 'Replay', job: 'the queue behind the price', prompt: 'Replay today with the order book',
    log: [['SCAN', 'walls above and below'], ['HIT', 'price meets a wall'], ['HELD', 'wall holds, price turns'], ['EATEN', 'wall gone, price runs']],
    start: (canvas, isBig) => mount(canvas, createHeat, { seed: 9, walls: 3, labels: isBig ? texts.bookHeat.captions : {} }),
  },
  {
    name: 'Ideas', job: 'what to try next', prompt: 'Give me something worth testing',
    log: [['READ', 'last year of trades'], ['LIST', 'five ideas'], ['PICK', 'the simplest one']],
    start: (canvas) => mount(canvas, createIdeas, { seed: 9 }),
  },
  {
    name: 'Skills', job: 'which checks to run', prompt: 'Which checks fit this idea?',
    log: [['USE', 'backtest check'], ['USE', 'look-ahead check'], ['STOP', 'no new trades in a losing streak']],
    start: (canvas) => mount(canvas, createSkills, { seed: 9, rows: 6, columns: 20 }),
  },
  {
    name: 'Research', job: 'digs through filings', prompt: 'Is the growth real?',
    log: [['PLAN', 'four steps'], ['GET', 'sales for six quarters'], ['CHECK', 'unpaid bills']],
    start: (canvas, isBig) => mount(canvas, createResearch, {
      title: isBig ? 'Made-up sales per quarter' : '',
      bars: [12, 15, 19, 26, 33, 41].map((value, i) => ({ name: `Q${i % 4 + 1}`, value, share: 0.3 + i * 0.1, note: isBig ? `${value}` : '' })),
    }),
  },
  {
    name: 'Prices', job: 'every half hour of 59 days', prompt: 'Show me when it gets wild',
    isSquare: true,
    log: [['LOAD', 'one cell, half an hour'], ['SORT', 'day by day'], ['FIND', 'the wildest day']],
    start: (canvas, isBig) => mount(canvas, createPrices, { seed: 9, labels: isBig ? texts.minuteWall.captions : {} }),
  },
  {
    name: 'Orders', job: 'sends it, on paper', prompt: 'Buy it on the paper account',
    log: [['MODE', 'paper account'], ['SEND', 'a small limit order'], ['FILL', 'partly, then all of it']],
    start: (canvas) => mount(canvas, createOrders, { lines: ORDERS, speed: 26, color: '#ffb454', prompt: '' }),
  },
  {
    name: 'Chart', job: 'bands and averages', prompt: 'Draw it with bands',
    log: [['DRAW', '72 candles'], ['ADD', 'bands'], ['ADD', 'two averages']],
    start: (canvas) => mount(canvas, createCandles, { seed: 25, count: 72 }),
  },
  {
    name: 'Sizing', job: 'how much on each', prompt: 'How big should each bet be?',
    isSquare: true,
    log: [['COST', 'fees counted'], ['TRIM', 'small changes ignored'], ['DONE', 'bets add up to one']],
    start: (canvas, isBig) => mount(canvas, createSizing, { seed: 9, names: NAMES, labels: isBig ? texts.longShort.captions : {} }),
  },
  {
    name: 'Forecast', job: 'bends with the news', prompt: 'What if the factory closes?',
    isSquare: true,
    log: [['CALM', 'nothing special'], ['NOTE', 'news arrives'], ['BEND', 'every path moves']],
    start: (canvas, isBig) => mount(canvas, createForecast, { seed: 9, labels: isBig ? texts.newsBend.captions : {} }),
  },
  {
    name: 'Luck test', job: 'was the winner just lucky?', prompt: 'Was the best one just lucky?',
    log: [['SPLIT', 'history in two'], ['PICK', 'the best half'], ['DROP', 'where it lands later']],
    start: (canvas) => mount(canvas, createLuck, { seed: 9, bins: 40, speed: 6, format: (value) => String(Math.round(value)) }),
  },
  {
    name: 'Backtest', job: 'tries every pair', prompt: 'Try every pair of averages',
    isSquare: true,
    log: [['TEST', 'every pair'], ['BEST', 'picked on the first part'], ['WARN', 'weaker afterwards']],
    start: (canvas, isBig) => mount(canvas, createBacktest, { seed: 9, labels: isBig ? texts.pairSweep.captions : {} }),
  },
  {
    name: 'Training', job: 'many tries, one line', prompt: 'Train it again from the start',
    log: [['RUN', 'try after try'], ['KEEP', 'the steady ones'], ['PLOT', 'all of them']],
    start: (canvas) => mount(canvas, createTraining, { seed: 9, ghosts: 40 }),
  },
  {
    name: 'Options', job: 'prices the fear', prompt: 'What move do options expect?',
    isSquare: true,
    log: [['READ', 'quotes as white dots'], ['SOLVE', 'one smooth surface'], ['DONE', 'off by very little']],
    start: (canvas, isBig) => mount(canvas, createSurface, {
      seed: 11, labels: isBig ? { surface, error: [before, after], dials: [short, long, swing, skew] } : {},
    }),
  },
]
