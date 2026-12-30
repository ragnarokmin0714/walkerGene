import './checks.css'
import createSplit from '@/effects/capital-tree/engine'
import createChains from '@/effects/edge-chains/engine'
import createForecast from '@/effects/forecast-race/engine'
import createFormula from '@/effects/formula-tree/engine'
import createBand from '@/effects/honest-band/engine'
import createRing from '@/effects/lead-ring/engine'
import createLookalikes from '@/effects/look-alikes/engine'
import createSieve from '@/effects/signal-sieve/engine'
import createCrash from '@/effects/tail-cloud/engine'
import createEcho from '@/effects/twist-strands/engine'
import createWavelets from '@/effects/wavelet-map/engine'
import texts from '../../../messages/exhibits/en.json'
import { every, find, make, marquee, mount, setText } from '../kit'
import { CHECKS, type Check } from './checks'

const TURN_MS = 3200

/** 圖上的字沿用特效室的英文說明；{ same, mean, … } 那一組要另外排成清單 */
const { same, mean, trend, drift, ...race } = texts.forecastRace.captions
const { crash, curve, counts, seen, fat, bell } = texts.tailCloud.captions

const START: Record<string, (canvas: HTMLCanvasElement) => void> = {
  wavelets: (canvas) => mount(canvas, createWavelets, { seed: 9, labels: texts.waveletMap.captions }),
  lookalikes: (canvas) => mount(canvas, createLookalikes, { seed: 9, labels: texts.lookAlikes.captions }),
  sieve: (canvas) => mount(canvas, createSieve, { seed: 9, labels: texts.signalSieve.captions }),
  formula: (canvas) => mount(canvas, createFormula, { seed: 9, labels: texts.formulaTree.captions }),
  leaders: (canvas) => mount(canvas, createRing, { seed: 9, labels: texts.leadRing.captions }),
  forecast: (canvas) => mount(canvas, createForecast, { seed: 9, labels: { ...race, methods: [same, mean, trend, drift] } }),
  band: (canvas) => mount(canvas, createBand, { seed: 9, labels: texts.honestBand.captions }),
  crash: (canvas) => mount(canvas, createCrash, { seed: 11, link: 0.5, tail: 3, labels: { pair: 'A × B', crash, curve, counts, bars: [seen, fat, bell] } }),
  split: (canvas) => mount(canvas, createSplit, { seed: 11, labels: { ...texts.capitalTree.captions, groups: ['A', 'B', 'C', 'D'] } }),
  edge: (canvas) => mount(canvas, createChains, { seed: 9, labels: texts.edgeChains.captions }),
}

/** 把 _{…} 和 ^{…} 換成真的下標與上標 */
function formulaOf(source: string): HTMLElement {
  const line = make('li')

  line.append(...source.split(/([_^]\{[^}]+\})/).filter(Boolean).map((part) => (
    /^[_^]\{/.test(part) ? make(part.startsWith('_') ? 'sub' : 'sup', '', part.slice(2, -1)) : part
  )))

  return line
}

function panelOf(check: Check, index: number): HTMLElement {
  const panel = make('article')
  const heading = make('h2')
  const formulas = make('ol', 'formulas')
  const asks = make('ul', 'asks')
  const canvas = document.createElement('canvas')
  const foot = make('p', 'verdict')

  panel.style.setProperty('--tone', check.tone)
  heading.append(make('b', '', String(index + 1).padStart(2, '0')), make('strong', '', check.title), make('span', '', check.about), make('i', '', 'live'))
  formulas.append(...check.formulas.map(formulaOf))
  asks.append(...check.asks.map((text) => make('li', '', text)))
  canvas.role = 'img'
  canvas.ariaLabel = `${check.title}: ${check.about}`
  foot.append(make('span', '', check.verdict), make('b', '', check.badge))
  panel.append(heading, formulas, asks, canvas, foot)
  START[check.key](canvas)

  return panel
}

find('main').append(...CHECKS.map(panelOf))
find('#pages').append(...CHECKS.map((check, i) => {
  const page = make('li', '', String(i + 1))

  page.style.setProperty('--tone', check.tone)

  return page
}))
find('#stats').append(...CHECKS.filter((_, i) => i % 2 === 0 || i === 9).map(({ title, badge, tone }, i) => {
  const tile = make('li')
  const canvas = document.createElement('canvas')

  canvas.ariaHidden = 'true'
  tile.style.setProperty('--tone', tone)
  tile.append(make('small', '', title), make('b', '', badge), canvas)
  void mount(canvas, createEcho, { strands: 3 + i, speed: 0.6 })

  return tile
}))
marquee('#tape', CHECKS.map(({ title, verdict, badge }) => ({ text: `${title}: ${verdict} (${badge})` })))

let turn = 0

/** 輪流點亮一格，左邊的三條式子跟著一條一條走 */
const show = () => {
  document.querySelectorAll('article').forEach((panel, i) => panel.classList.toggle('on', i === turn))
  document.querySelectorAll('#pages li').forEach((page, i) => page.classList.toggle('on', i === turn))
  setText('#day', String(turn + 1))
}

show()
every(TURN_MS, () => {
  turn = (turn + 1) % CHECKS.length
  show()
})
