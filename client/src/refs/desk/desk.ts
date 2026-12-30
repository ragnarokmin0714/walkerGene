import './desk.css'
import createGauge from '@/effects/arc-gauge/engine'
import type { ArcGaugeParams } from '@/effects/arc-gauge/types'
import createFigures from '@/effects/line-figures/engine'
import type { FigureName } from '@/effects/line-figures/types'
import createFlow from '@/effects/mirror-flow/engine'
import createPeaks from '@/effects/peak-bars/engine'
import createPinch from '@/effects/pinch-ribbon/engine'
import createRobots from '@/effects/robot-parade/engine'
import createGrid from '@/effects/signal-grid/engine'
import createTwist from '@/effects/twist-strands/engine'
import { every, find, make, marquee, mount, plain, setText, signed } from '../kit'
import { candlesOf, totalOf } from './charts'
import markup from './desk.html?raw'
import { clock, createSession, MINUTES, type Session } from './session'
import { drawWires } from './wires'

type Extra = 'phase' | 'peaks' | 'ticks' | 'wave'

export interface DeskOptions {
  id: string
  name: string
  /** 正中央那一格左上角的字 */
  method: string
  /** 一次買賣幾單位 */
  size: number
  seed: number
  /** 左右兩排的圖：單數在左邊，雙數在右邊 */
  figures: readonly FigureName[]
  /** 最下面那一排的順序 */
  strip: readonly Extra[]
  /** 正中央的主角 */
  mountCore: (canvas: HTMLCanvasElement) => void
}

const TILES = [
  ['P / up', 'up'], ['P / down', 'dn'], ['Log move', 'bp'], ['Taker buy', 'coin'], ['Ticks', '1m'],
  ['Taker sell', 'coin'], ['Range', 'usd'], ['Last P&L', 'usd'], ['Up calls', '12h'], ['Down calls', '12h'],
] as const

const EXTRAS: Record<Extra, readonly [title: string, note: string, start: (canvas: HTMLCanvasElement) => void]> = {
  phase: ['Phase mix', '3 ch', (canvas) => mount(canvas, createTwist, { strands: 16 })],
  peaks: ['Audio FFT', 'fft', (canvas) => mount(canvas, createPeaks, { seed: 4, columns: 36 })],
  ticks: ['Tick map', '6 × 46', (canvas) => mount(canvas, createGrid, { seed: 9, rows: 6, columns: 46 })],
  wave: ['Wave field', '3d', (canvas) => mount(canvas, createPinch, {})],
}

const CHARGES = 90
const STEP_MS = 650

function canvasOf(label: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')

  canvas.role = 'img'
  canvas.ariaLabel = label

  return canvas
}

function buildTiles(figures: readonly FigureName[]): void {
  TILES.forEach(([title, unit], i) => {
    const tile = make('li', 'tile')
    const canvas = canvasOf(`Line figure: ${figures[i]}`)
    const foot = make('p')

    tile.dataset.tile = String(i)
    foot.append(make('b', 'value'), make('i', '', unit))
    tile.append(make('h3', '', title), make('i', 'number', String(i + 1).padStart(2, '0')), canvas, foot)
    find(i % 2 ? '.tiles.right' : '.tiles.left').append(tile)
    void mount(canvas, createFigures, { figures: [figures[i]], seed: 21 + i })
  })
}

function buildStrip(order: readonly Extra[]): void {
  for (const key of order) {
    const [title, note, start] = EXTRAS[key]
    const panel = make('article', 'panel')
    const heading = make('h2', '', `${title} `)
    const canvas = canvasOf(title)

    heading.append(make('i', '', note))
    panel.append(heading, canvas)
    find('.strip').append(panel)
    start(canvas)
  }
}

/** 左右兩排的數字，順序和 TILES 相同 */
function tileValues({ chance, candles, trades, minute }: Session): string[] {
  const last = candles[candles.length - 1]
  const busy = last.volume / 14
  const ups = Math.round(minute * 0.42)

  return [
    `${plain(chance * 100)}%`, `${plain((1 - chance) * 100)}%`, signed((last.close / last.open - 1) * 10_000),
    plain(busy * chance * 2), plain(Math.round(busy * 900), 0), plain(busy * (1 - chance) * 2),
    plain(last.high - last.low), trades.length ? signed(trades[0].gross) : '0', String(ups), String(minute - ups),
  ]
}

function showNumbers(session: Session, time: string): void {
  const { candles, chance, minute, totals, peak, drop, trades } = session
  const last = candles[candles.length - 1]
  const total = totals[totals.length - 1]
  const move = (last.close / last.open - 1) * 10_000
  const isUp = chance >= 0.5
  const texts: Record<string, string> = {
    price: plain(last.close), total: signed(total), clock: `${time} UTC`, ref: `Ref ${plain(last.open)}`,
    move: `${signed(move)} bp`, call: isUp ? 'UP' : 'DOWN', sure: `${plain(Math.max(chance, 1 - chance) * 100)}%`,
    up: `${plain(chance * 100)}%`, down: `${plain((1 - chance) * 100)}%`, progress: `${minute} / ${MINUTES}`,
    entry: plain(last.open), exit: plain(last.close), high: plain(last.high), low: plain(last.low),
    peak: signed(peak), drop: plain(drop), minutes: `${minute} min`,
  }

  for (const [key, text] of Object.entries(texts)) setText(`[data-${key}]`, text)
  find('.total').dataset.tone = total < 0 ? 'down' : 'up'
  find('[data-move]').className = move < 0 ? 'down' : 'up'
  find('.call').dataset.tone = isUp ? 'up' : 'down'
  tileValues(session).forEach((text, i) => setText(`[data-tile="${i}"] .value`, text))
  find('#log').replaceChildren(...trades.map((trade) => {
    const row = make('tr')

    row.append(
      make('td', '', trade.at), make('td', trade.isUp ? 'up' : 'down', trade.isUp ? 'UP' : 'DOWN'),
      make('td', trade.gross < 0 ? 'down' : 'up', signed(trade.gross)), make('td', '', signed(trade.total)),
    )

    return row
  }))
}

const gaugeOf = ({ won, lost, passed }: Pick<Session, 'won' | 'lost' | 'passed'>, size: number): ArcGaugeParams => ({
  seed: 5,
  label: 'WIN RATE',
  value: won / Math.max(1, won + lost),
  rows: [['Trades', String(won + lost)], ['Won / lost', `${won} / ${lost}`], ['Passed', String(passed)], ['Size', `${size} coin`]],
})

export async function startDesk({ id, name, method, size, seed, figures, strip, mountCore }: DeskOptions): Promise<void> {
  document.body.innerHTML = markup
  setText('[data-id]', id)
  setText('[data-name]', name)
  setText('[data-method]', method)
  setText('[data-size]', `Gross P&L / ${size} coin`)
  find('.charge').append(...Array.from({ length: CHARGES }, () => make('i')))
  buildTiles(figures)
  buildStrip(strip)
  drawWires()
  mountCore(find<HTMLCanvasElement>('[data-fx="core"]'))
  void mount('[data-fx="twist"]', createTwist, { strands: 9 })
  void mount('[data-fx="flow"]', createFlow, { seed: 21, labels: { up: 'buy', down: 'sell' } })
  void mount('[data-fx="robots"]', createRobots, { seed: 5, lanes: [{ name: '', value: 1 }], robots: 10 })

  const step = createSession(seed, size)
  const gauge = await mount('[data-fx="gauge"]', createGauge, gaugeOf({ won: 0, lost: 0, passed: 0 }, size))

  const show = () => {
    const session = step()
    const { minute, candles, totals } = session

    showNumbers(session, clock(minute))
    find('#candles').innerHTML = candlesOf(candles)
    find('#total').innerHTML = totalOf(totals, MINUTES)
    document.querySelectorAll('.charge i').forEach((lamp, i) => lamp.classList.toggle('on', i < minute / MINUTES * CHARGES))
    gauge?.update(gaugeOf(session, size))
  }

  // 先跑一段，打開時就有東西看
  for (let i = 0; i < 260; i++) step()
  show()
  marquee('#tape', step().candles.map(({ open, close }) => ({ text: plain(close), tone: close < open ? 'down' : 'up' })))
  every(STEP_MS, show)
}
