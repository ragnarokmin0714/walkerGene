import './lab.css'
import { createRandom } from '@/effects/core/random'
import createSurface from '@/effects/return-surface/engine'
import { averageAt, FAST, LATER, PRACTICE, SIDE, SLOW, startOf, trade, WINDOWS, type Pick, type Study, type Walk } from '@/effects/return-surface/model'
import { colorAt } from '@/effects/return-surface/terrain'
import { find, make, mount, plain, setText, signed } from '../kit'
import { area, paint, type Shape } from '../svg'
import { drawWires } from './wires'

const SEED = 16
/** 買賣一次扣萬分之五 */
const FEE = 5
const HOURS = PRACTICE + LATER
const [VIOLET, TEAL, ORANGE, INK] = ['#5b3f9e', '#2f8575', '#a04a12', '#1c1b1f']
const COLORS = ['#6a3fc4', '#3d7038', '#12776b', '#2f5597']
const CELLS = 12

/** 正在看的那一段：從第幾小時開始，用哪一組參數（各看幾小時） */
interface Case {
  walk: Walk
  from: number
  fast: number
  slow: number
}

const percent = (share: number) => `${signed(share * 100)}%`
const volumes = Array.from({ length: 700 }, ((random) => () => random.range(0.2, 1) ** 2)(createRandom(SEED)))
const line = (values: readonly number[], toX: (i: number) => number, toY: (value: number) => number) =>
  `M${values.map((value, i) => `${toX(i).toFixed(1)} ${toY(value).toFixed(1)}`).join('L')}`

/** 上面那條：價格、兩條平均線與成交量，右邊橘色的是還沒看的 */
function drawStrip({ walk, from, fast, slow }: Case) {
  const hours = Array.from({ length: HOURS }, (_, i) => from + i)
  const shown = hours.map((hour) => walk.prices[hour])
  const [low, high] = [Math.min(...shown), Math.max(...shown)]
  const toX = (i: number) => i / (HOURS - 1) * 984
  const toY = (price: number) => 62 - (price - low) / (high - low) * 54
  const split = toX(PRACTICE)

  paint('#strip', [
    { tag: 'rect', x: 0, y: 0, width: split, height: 88, fill: '#ece7f8' },
    { tag: 'rect', x: split, y: 0, width: 984 - split, height: 88, fill: '#fdf0dc' },
    ...hours.map((hour, i): Shape => {
      const tall = 4 + volumes[hour % volumes.length] * 17

      return { tag: 'rect', x: toX(i) - 1, y: 86 - tall, width: 1.7, height: tall, fill: walk.prices[hour] >= walk.prices[hour - 1] ? '#8fb38a' : '#d99a80' }
    }),
    { tag: 'path', d: line(shown, toX, toY), stroke: '#8d86a0', 'stroke-width': 0.9, fill: 'none' },
    { tag: 'path', d: line(hours.map((hour) => averageAt(walk, hour, fast)), toX, toY), stroke: VIOLET, 'stroke-width': 1.8, fill: 'none' },
    { tag: 'path', d: line(hours.map((hour) => averageAt(walk, hour, slow)), toX, toY), stroke: TEAL, 'stroke-width': 1.8, fill: 'none' },
    { tag: 'line', x1: split, x2: split, y1: 0, y2: 88, stroke: ORANGE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' },
  ])
}

/** 兩排要試的數字，亮著的是現在的第一名；右邊是試出來的結果 */
function drawCells({ grid, low, high, picks: [{ fast, slow }] }: Study) {
  const light = (selector: string, chosen: number) => {
    const at = Math.min(CELLS - 1, Math.floor(chosen / SIDE * CELLS))

    find(selector).replaceChildren(...Array.from({ length: CELLS * 3 }, (_, i) => make('i', i === at ? 'on' : '')))
  }

  light('#fast-cells', fast)
  light('#slow-cells', slow)
  find('#results').replaceChildren(...Array.from({ length: 54 }, (_, i) => {
    const cell = make('i')
    const [across, along] = [Math.round(i % 9 * (SIDE - 1) / 8), Math.round(Math.floor(i / 9) * (SIDE - 1) / 5)]

    cell.style.background = colorAt((grid[along * SIDE + across] - low) / (high - low || 1))

    return cell
  }))
}

function drawRegions(walk: Walk, from: number, picks: readonly Pick[]) {
  const most = Math.max(...picks.map(({ net }) => Math.abs(net)), 0.001)

  find('#regions').replaceChildren(...picks.map(({ fast, slow, net }, i) => {
    const row = make('tr')
    const [bar, name, badge] = [make('td', 'bar'), make('th'), make('b', '', 'ABCD'[i])]
    const { drop } = trade(walk, { from, hours: PRACTICE, fast: FAST[fast], slow: SLOW[slow], fee: FEE })

    row.style.setProperty('--tone', COLORS[i])
    row.style.setProperty('--share', String(Math.abs(net) / most))
    if (net < 0) row.className = 'loss'
    bar.append(make('i'))
    name.append(badge)
    row.append(name, make('td', '', `${FAST[fast]} / ${SLOW[slow]}`), bar, make('td', 'net', percent(net)), make('td', '', `${(drop * 100).toFixed(2)}%`))

    return row
  }))
}

/** 同一組參數，買賣一次貴一點，成績就少一點 */
function drawCost({ walk, from, fast, slow }: Case) {
  const nets = Array.from({ length: 7 }, (_, i) => trade(walk, { from, hours: PRACTICE, fast, slow, fee: i * 5 }).net)
  const [low, high] = [Math.min(0, ...nets), Math.max(0, ...nets)]
  const toX = (i: number) => 8 + i * 42
  const toY = (net: number) => 74 - (net - low) / (high - low || 1) * 62

  paint('#cost', [
    { tag: 'path', d: `${line(nets, toX, toY)}L${toX(6)} ${toY(0)}L${toX(0)} ${toY(0)}Z`, fill: '#fdf0dc' },
    { tag: 'line', x1: 0, x2: 270, y1: toY(0), y2: toY(0), stroke: '#77706a', 'stroke-dasharray': '4 3' },
    { tag: 'path', d: line(nets, toX, toY), stroke: ORANGE, 'stroke-width': 1.8, fill: 'none' },
    ...nets.map((net, i): Shape => ({ tag: 'circle', cx: toX(i), cy: toY(net), r: i === 1 ? 6 : 4, fill: i === 1 ? VIOLET : '#d98a45' })),
  ])
  setText('#cost-low', percent(nets[0]))
  setText('#cost-high', percent(nets[6]))
}

/** 底下兩塊：同一組參數，挑的時候和後來各走得如何 */
function drawPanel(name: 'in' | 'out', color: string, run: { worth: readonly number[], net: number, drop: number, trades: number }) {
  const level = (Math.max(...run.worth) - 1) / (Math.max(...run.worth) - Math.min(...run.worth) || 1)

  paint(`#${name}-line`, [
    ...Array.from({ length: 7 }, (_, i): Shape => ({ tag: 'line', x1: i * 78, x2: i * 78, y1: 0, y2: 100, stroke: color, 'stroke-opacity': 0.16 })),
    ...area(run.worth, [0, 8, 466, 84], color),
    { tag: 'line', x1: 0, x2: 470, y1: 8 + level * 84, y2: 8 + level * 84, stroke: INK, 'stroke-opacity': 0.4, 'stroke-dasharray': '5 4' },
  ])
  setText(`#${name}-net`, percent(run.net))
  setText(`#${name}-trades`, `Trades ${run.trades}`)
  setText(`#${name}-drop`, `MDD ${(run.drop * 100).toFixed(2)}%`)
}

function runOf({ walk, from, fast, slow }: Case, hours: number) {
  const worth = [1]
  const result = trade(walk, { from, hours, fast, slow, fee: FEE }, (value) => worth.push(value))

  return { ...result, worth }
}

function show(study: Study, walk: Walk) {
  const from = startOf(study.window)
  const [best] = study.picks
  const [fast, slow] = [FAST[best.fast], SLOW[best.slow]]
  const now: Case = { walk, from, fast, slow }
  const last = from + HOURS - 1

  setText('#last', `$${plain(walk.prices[last])}`)
  setText('#day', percent(walk.prices[last] / walk.prices[last - 24] - 1))
  setText('#fast-name', `Average ${fast}`)
  setText('#slow-name', `Average ${slow}`)
  setText('#window', `Window ${study.window + 1} / ${WINDOWS}`)
  setText('#locked', `${fast} / ${slow}`)
  paint('#pulse', Array.from({ length: 48 }, (_, i): Shape => {
    const tall = 5 + volumes[(last - i + volumes.length) % volumes.length] * 20

    return { tag: 'rect', x: 286 - i * 6.1, y: 26 - tall, width: 4.4, height: tall, fill: walk.prices[last - i] >= walk.prices[last - i - 1] ? '#7fa263' : i % 5 ? '#d98a45' : '#8a6bd6' }
  }))
  drawStrip(now)
  drawCells(study)
  drawRegions(walk, from, study.picks)
  drawCost(now)
  drawPanel('in', VIOLET, runOf(now, PRACTICE))
  drawPanel('out', ORANGE, runOf({ ...now, from: from + PRACTICE }, LATER))
}

drawWires('#wires')
void mount('#surface', createSurface, {
  seed: SEED, fee: FEE, onWindow: show, labels: { fast: 'FAST LINE', slow: 'SLOW LINE', scale: 'NET RETURN', spread: 'All 1,089 results', best: 'BEST IN-SAMPLE' },
})
