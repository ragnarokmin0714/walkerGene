import './desk.css'
import createField from '@/effects/belief-field/engine'
import { KIND_COLORS, LINK_COLORS } from '@/effects/code-ball/colors'
import createBall from '@/effects/code-ball/engine'
import type { CodeBallParams } from '@/effects/code-ball/types'
import { createRandom } from '@/effects/core/random'
import createFan from '@/effects/outcome-fan/engine'
import type { Picked } from '@/effects/outcome-fan/types'
import createStrike from '@/effects/strike-paths/engine'
import createTrust from '@/effects/trust-curve/engine'
import { every, find, make, marquee, mount, plain, setText, signed } from '../kit'
import { arc, area, paint } from '../svg'
import { AGENTS, ASSETS, CALLS, CLUES, KINDS, LINKS, OUTCOMES, POSTS, ROLES, STEPS, TITLES } from './data'

const NODES = 5000
const ROUNDS = 40
const CLUE_COLORS = ['#5a3fd8', '#2f6be8', '#0d9297', '#d98304', '#e0157f', '#f0480f']

const random = createRandom(21)
const pad = (value: number) => String(value).padStart(2, '0')
const stamp = (seconds: number) => `${pad(12 + Math.floor(seconds / 3600) % 12)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(Math.floor(seconds) % 60)}`

let clock = 31 * 60 + 8
let total = 2492.03
let round = 1

const terms = (selector: string, rows: readonly (readonly [string, string, string?])[]) =>
  find(selector).replaceChildren(...rows.map(([name, value, tone]) => {
    const row = make('div')

    row.append(make('dt', '', name), make('dd', tone, value))

    return row
  }))

/* ---------- 帳戶 ---------- */

const equity = Array.from({ length: 24 }, (_, i) => 20 + i * 3.2 + random.gauss() * 6)

function showMoney() {
  const today = 230.19 + (total - 2492.03)

  setText('#total', `$${plain(total)}`)
  terms('#figures', [
    ['All-time P&L', `$${plain(total)}`], ['Today', `+$${plain(today)}`, 'green'], ['Trades', '2,436'], ['Win rate', '48.8%'], ['Sharpe', '3.75'], ['Max DD', '-5.1%', 'red'],
  ])
  find('#notes').replaceChildren(make('li', 'green', '+41.5% in 15 days'), make('li', 'green', `Today +$${plain(today)}`), make('li', '', 'Best trade ×6.25'))
  find('#assets').replaceChildren(...ASSETS.map(({ name, color, share }) => {
    const row = make('li')

    row.style.setProperty('--tone', color)
    row.style.setProperty('--share', String(share * 1.7))
    row.append(make('b', '', name), make('span', '', `+$${plain(total * share, 0)}`))

    return row
  }))
  paint('#equity', [
    ...area(equity, [0, 6, 180, 78], '#5a3fd8'),
    ...equity.slice(2).flatMap((value, i) => {
      const drop = Math.max(equity[i], equity[i + 1]) - value

      return drop > 6 ? [{ tag: 'path' as const, d: `M${i * 7.8} 96h15.6l-7.8 ${Math.min(30, drop * 2.2)}Z`, fill: '#ef5a6e' }] : []
    }),
  ])
}

function setUpAccount() {
  let from = 0

  paint('#donut', ASSETS.map(({ share, color }) => {
    const piece = arc([from, from + share - 0.012], color)

    from += share

    return piece
  }))
  setText('#rate', '48.8%')
  terms('#small', [['Profit f.', '3.25'], ['Avg edge', '+6.6%', 'green'], ['Sortino', '5.22'], ['Streak', '15 d'], ['Trades', '2,436'], ['Sharpe', '3.75'], ['Fees', '$41'], ['Max DD', '-5.1%', 'red']])
  marquee('#tape', Array.from({ length: 14 }, (_, i) => {
    const { name } = random.pick(ASSETS)
    const gain = random.range(-3, 6)

    return { text: `${stamp(clock - i * 31)} ${name} ${gain > 0 ? '↑' : '↓'} ${signed(gain)}`, tone: gain > 0 ? 'green' : 'red' }
  }))
}

/* ---------- 程式球：左邊的開關都真的有用 ---------- */

const ball: CodeBallParams = { seed: 21, nodes: NODES, by: 'kind', zoom: 1, hidden: [], hiddenLinks: [], labels: { kinds: KINDS, groups: 'Communities' } }

/** 一排可以打勾的項目；點用圓的、線用長的 */
const boxes = (selector: string, names: readonly string[], colors: readonly string[]) =>
  find(selector).append(...names.map((name, i) => {
    const [label, input, dot] = [make('label'), document.createElement('input'), make('i')]

    input.type = 'checkbox'
    input.checked = true
    input.value = String(i)
    dot.style.background = colors[i]
    label.append(input, dot, make('span', '', name))

    return label
  }))

const unchecked = (selector: string) =>
  [...find(selector).querySelectorAll('input')].filter(({ checked }) => !checked).map(({ value }) => Number(value))

async function setUpBall() {
  boxes('#kinds', KINDS, KIND_COLORS)
  boxes('#links', LINKS, LINK_COLORS)
  setText('#nodes', plain(NODES, 0))

  const effect = await mount('#ball', createBall, ball)
  let isTouched = false
  const change = (next: Partial<CodeBallParams>) => {
    Object.assign(ball, next)
    effect?.update({ ...ball })
    for (const button of document.querySelectorAll<HTMLElement>('[data-by]')) button.ariaPressed = String(button.dataset.by === ball.by)
  }

  find('#filters').addEventListener('change', () => change({ hidden: unchecked('#kinds'), hiddenLinks: unchecked('#links') }))
  document.querySelectorAll<HTMLElement>('[data-by]').forEach((button) => button.addEventListener('click', () => {
    isTouched = true
    change({ by: button.dataset.by === 'group' ? 'group' : 'kind' })
  }))
  document.querySelectorAll<HTMLElement>('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
    const factor = Number(button.dataset.zoom)

    change({ zoom: factor ? Math.min(3, Math.max(0.6, (ball.zoom ?? 1) * factor)) : 1 })
  }))
  // 重新整理索引：全部打開、回到原來的大小
  find('#reindex').addEventListener('click', () => {
    for (const input of find('#filters').querySelectorAll('input')) input.checked = true
    change({ hidden: [], hiddenLinks: [], zoom: 1 })
  })
  // 還沒有人動過開關時，和影片一樣過一會兒換成照群組上色
  every(11000, () => {
    if (!isTouched) change({ by: ball.by === 'kind' ? 'group' : 'kind' })
  })
}

/* ---------- 一行一行往上跑的紀錄 ---------- */

let rows = 19025

function addCall() {
  const [from, to, file] = random.pick(CALLS)
  const took = random.next() < 0.12 ? random.range(20, 90) : random.range(0.005, 1.6)
  const row = make('tr')
  const [call, time] = [make('td'), make('td', took > 10 ? 'slow' : 'fast', took.toFixed(took > 10 ? 1 : 3))]

  call.append(make('b', '', from), ' → ', make('b', 'to', to))
  row.append(make('td', '', `${stamp(clock)}.${100 + random.index(899)}`), call, make('td', '', file), time)
  find('#calls').prepend(row)
  while (find('#calls').children.length > 5) find('#calls').lastElementChild?.remove()
  setText('#rows', plain(rows++, 0))
}

function addAction() {
  const [verb, said, mood] = random.pick(POSTS)
  const row = make('li')
  const line = make('p')

  line.append(make('span', '', verb), ` ${said}`)
  row.append(make('b', '', random.pick(AGENTS)), make('i', '', random.pick(ROLES)), make('time', '', stamp(clock)), line, make('em', mood > 0 ? 'green' : 'red', signed(mood * random.range(0.1, 0.9))))
  find('#actions').prepend(row)
  while (find('#actions').children.length > 4) find('#actions').lastElementChild?.remove()
}

/* ---------- 模擬：每過一輪更新上面的四格 ---------- */

function showRound(next: number, bulls: number) {
  // 特效說的是剛談完第幾輪，畫面上寫的是正在談的那一輪
  round = next % ROUNDS + 1
  terms('#cards', [['Agents', '2,000'], ['Round', `${round}/${ROUNDS}`], ['Actions', plain(260 + round * 109, 0)], ['P(up)', bulls.toFixed(3), bulls > 0.5 ? 'green' : 'red']])
  setText('#forecast', bulls.toFixed(3))
  find('#call').className = bulls > 0.5 ? 'green' : 'red'
  setText('#call', bulls > 0.5 ? 'leans up' : 'leans down')
  setText('#log', `${stamp(clock)} graph: +2 entities, +6 relations\n${stamp(clock)} round ${round}/${ROUNDS}: up ${bulls.toFixed(2)}, down ${(1 - bulls).toFixed(2)}`)

  const stage = round >= ROUNDS - 4 ? 3 : 2

  find('#steps').replaceChildren(...STEPS.map((name, i) => make('li', i < stage ? 'done' : i === stage ? 'on' : '', i < stage ? `✓ ${name}` : `${pad(i + 1)} ${name}`)))
}

function showOutcome({ index, count, kinds }: Picked) {
  const name = OUTCOMES[index]

  setText('#node', name)
  setText('#summary', `Comes true if ${name.split(' ')[0]} ends ${name.endsWith('up') ? 'at or above' : 'below'} the line.`)
  setText('#count', String(count))
  find('#mix').replaceChildren(...kinds.map((share, i) => {
    const part = make('i')

    part.style.flexGrow = String(share)
    part.style.background = CLUE_COLORS[i]

    return part
  }))
}

setUpAccount()
showMoney()
showRound(0, 0.5)
setText('#chance', 'P(up) …')
for (let i = 0; i < 5; i++) addCall()
for (let i = 0; i < 4; i++) addAction()
setText('#clock', `${stamp(clock)} UTC`)
setText('#ping', '14 ms')

void setUpBall()
void mount('#trust', createTrust, { seed: 21, lean: 0.12, labels: { said: 'predicted', came: 'realised', score: 'Brier score, lower is better', parts: ['Reliability', 'Resolution', 'Uncertainty'], gap: 'ECE {value}', count: '{count} forecasts' } })
void mount('#strike', createStrike, {
  seed: 21, gap: 0.15, labels: { past: '-20 s', now: 'now', close: 'close', strike: 'K' },
  onChance: (chance: number) => {
    setText('#chance', `P(up) ${chance.toFixed(2)}`)
    find('#chance').className = chance > 0.5 ? 'good' : 'bad'
  },
})
void mount('#field', createField, { seed: 21, onRound: showRound, labels: { sides: ['bear', 'bull'], news: [TITLES.bad, TITLES.good], round: 'round {round}/{total}', belief: 'BELIEF' } })
void mount('#fan', createFan, { seed: 21, nodes: 300, outcomes: OUTCOMES, hub: 'Inflation print', names: CLUES, onPick: showOutcome })

every(1000, () => {
  clock++
  setText('#clock', `${stamp(clock)} UTC`)
  setText('#ping', `${12 + random.index(5)} ms`)
})
every(850, addCall)
every(1700, addAction)
every(2400, () => {
  total += random.range(-2, 6)
  showMoney()
})
