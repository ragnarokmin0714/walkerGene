import './room.css'
import createBlocks from '@/effects/block-stream/engine'
import createPrints from '@/effects/bubble-tape/engine'
import createCandles from '@/effects/candles/engine'
import { createRandom } from '@/effects/core/random'
import createMix from '@/effects/drop-histogram/engine'
import createExits from '@/effects/exit-gates/engine'
import createTorus from '@/effects/fiber-torus/engine'
import createMatrix from '@/effects/payoff-matrix/engine'
import createLadder from '@/effects/score-ladder/engine'
import createStars from '@/effects/shared-stars/engine'
import createTide from '@/effects/tide-gauge/engine'
import texts from '../../../messages/exhibits/en.json'
import { every, find, make, marquee, mount, plain, setText, signed } from '../kit'
import { COLORS, FIBERS, KINDS, RULES, STARS } from './data'

const random = createRandom(20)
const NAMES = STARS.map(({ name }) => name)
const LOG_ROWS = 11

const { signal, sure, cost, ...ladder } = texts.scoreLadder.captions

void mount('#matrix', createMatrix, { seed: 9, names: NAMES.slice(0, 4), labels: texts.payoffMatrix.captions })
void mount('#stars', createStars, { seed: 5, stars: STARS, labels: { summary: 'Holds {count}, {shared} of them shared', users: 'Held by' } })
void mount('#torus', createTorus, { seed: 5, tilt: 12, groups: FIBERS })
void mount('#blocks', createBlocks, {
  title: '1 BLOCK = 10 ORDERS',
  layers: KINDS.map((name, i) => ({ name, color: COLORS[i] })),
  columns: Array.from({ length: 26 }, (_, i) => ({
    name: String(i + 1),
    blocks: KINDS.map((_kind, k) => (k ? random.index(3) : 6 + random.index(8))),
  })),
  tags: [3, 9, 14, 20].map((column, i) => ({ column, layer: i + 1, text: `${KINDS[i + 1]} +${3 + random.index(6)}` })),
})
void mount('#tide', createTide, {
  seed: 9, text: { above: 'model above', below: 'model below', zones: 'gap', range: ['-60 s', 'now'] },
})
void mount('#exits', createExits, { seed: 9, reach: 18, labels: texts.exitGates.captions })
void mount('#ladder', createLadder, { seed: 9, pass: 62, labels: { ...ladder, parts: [signal, sure, cost] } })
void mount('#candles', createCandles, { seed: 25, count: 60, format: (price) => price.toFixed(2) })
void mount('#mix', createMix, { seed: 9, bins: 30, format: (value) => String(Math.round(value)) })
void mount('#prints', createPrints, { seed: 9, bulk: 0.35, labels: texts.bubbleTape.captions })

/** 上面那排數字、錢包和紀錄：每一步各改一點 */
let wallet = 48210.4
let fills = 540
let second = 16 * 3600 + 26 * 60 + 46

const SAYS = ['fair {n}¢, ask {m}¢', 'skip, edge too thin', 'filled {n} at {m}¢', 'book thin, wait', 'cooldown {n} s', 'close {n} at {m}¢'] as const
const TONES = ['gold', 'red', 'green', 'red', 'blue', 'green'] as const

function lineOf(): HTMLElement {
  const row = make('li')
  const at = random.index(SAYS.length)
  const text = SAYS[at].replace('{n}', String(10 + random.index(60))).replace('{m}', String(20 + random.index(60)))

  row.append(make('i', '', clockOf()), make('b', TONES[at], ['ENTRY', 'SKIP', 'FILL', 'WAIT', 'GUARD', 'TAKE'][at]), make('span', '', `${random.pick(NAMES)}  ${text}`))

  return row
}

function clockOf(): string {
  return [second / 3600 % 24, second / 60 % 60, second % 60].map((part) => String(Math.floor(part)).padStart(2, '0')).join(':')
}

function showFigures(): void {
  const items = [
    ['Coin', plain(60_900 + random.gauss() * 30)], ['Fills', String(fills)], ['Avg edge', `+${random.range(3.4, 3.9).toFixed(1)}¢`],
    ['Ring', random.range(0.3, 0.6).toFixed(3)], ['Paths', '4,096'],
  ]

  find('#figures').replaceChildren(...items.map(([name, value]) => {
    const item = make('div')

    item.append(make('dt', '', name), make('dd', '', value))

    return item
  }))
  setText('#wallet', `${signed(wallet)} $`)
  setText('#clock', `${clockOf()} UTC`)
}

find('#log').append(...Array.from({ length: LOG_ROWS }, () => {
  second += 2

  return lineOf()
}))
showFigures()
marquee('#tape', Array.from({ length: 12 }, () => {
  const gain = random.gauss() * 900 + 300

  return { text: `${random.pick(NAMES)} ${random.next() < 0.5 ? 'UP' : 'DOWN'} ${plain(random.range(400, 4000), 1)} sh ${signed(gain)} $`, tone: gain < 0 ? 'red' : 'green' }
}))
marquee('#rules', RULES.map((text) => ({ text })))

every(1000, () => {
  second++
  if (random.next() < 0.45) {
    wallet += random.gauss() * 60 + 12
    fills++
    find('#log').firstElementChild?.remove()
    find('#log').append(lineOf())
  }

  showFigures()
})
