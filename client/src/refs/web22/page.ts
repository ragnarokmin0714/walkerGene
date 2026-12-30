import './sorter.css'
import { createRandom } from '@/effects/core/random'
import createBowl from '@/effects/sorting-bowl/engine'
import { OVER, POURED, SORTED } from '@/effects/sorting-bowl/model'
import texts from '../../../messages/exhibits/en.json'
import { find, make, mount, setText } from '../kit'

/** 五個幫手；輪到誰，整頁就換成誰的顏色 */
const HELPERS = [
  { name: 'Catcher', tool: 'reads the inbox', card: 'everything that came in overnight', color: '#2f8fc4', soft: '#e8f4fb', said: '260 notes found, all saved', ask: 'Collect every note that came in since yesterday.' },
  { name: 'Sieve', tool: 'scores each note', card: 'most of it goes straight out', color: '#a87900', soft: '#fdf5df', said: '5 kept, 255 dropped with reasons', ask: 'Score every note from 1 to 10. Keep the top 5.' },
  { name: 'Finder', tool: 'looks things up', card: 'homework before you answer', color: '#c94b44', soft: '#fdecea', said: 'one useful fact for each note', ask: 'Find one thing I should know before I answer.' },
  { name: 'Drafter', tool: 'writes short replies', card: 'a reply worth reading', color: '#6a55d8', soft: '#efecfc', said: '5 drafts, all under 60 words', ask: 'Reply in under 60 words. Hold it for my OK.' },
  { name: 'Keeper', tool: 'remembers people', card: 'nobody gets forgotten', color: '#23875a', soft: '#e6f6ee', said: '2 answered, 1 to follow up', ask: 'Show me every morning who is still waiting.' },
] as const

/** 碗的動作放慢一點，五個人才來得及輪一圈 */
const SPEED = 0.6
const REST = (OVER - SORTED) / 3
/** 每個人從第幾秒開始：前兩個跟著碗的動作，後三個平分剩下的時間 */
const STARTS = [0, POURED, SORTED, SORTED + REST, SORTED + REST * 2]
const BARS = 9

const random = createRandom(22)

find('#team').append(...HELPERS.map(({ name, tool, color }) => {
  const item = make('li')

  item.style.setProperty('--tone', color)
  item.append(make('b', '', name), make('small', '', tool))

  return item
}))
find('#lamps').append(...HELPERS.map(({ color }) => {
  const lamp = make('i')

  lamp.style.setProperty('--tone', color)

  return lamp
}))
find('#cards').append(...HELPERS.map(({ name, card, color, soft }, i) => {
  const item = make('li')
  const bars = make('p')

  item.style.setProperty('--tone', color)
  item.style.setProperty('--soft', soft)
  bars.ariaHidden = 'true'
  bars.append(...Array.from({ length: BARS }, (_, k) => {
    const bar = make('i')

    bar.style.height = `${Math.round(random.range(20, 100))}%`
    bar.style.animationDelay = `${-k * 0.23}s`

    return bar
  }))
  item.append(make('small', '', String(i + 1).padStart(2, '0')), make('b', '', name), make('span', '', card), bars)

  return item
}))

function show(turn: number): void {
  const { name, ask, color, soft } = HELPERS[turn]
  const before = HELPERS[(turn + HELPERS.length - 1) % HELPERS.length]
  const root = document.documentElement.style

  root.setProperty('--now', color)
  root.setProperty('--now-soft', soft)
  setText('#who', `Ask ${name}`)
  setText('#ask', ask)
  find('#said').replaceChildren(...[before, HELPERS[turn]].map((helper) => {
    const line = make('li')

    line.style.setProperty('--tone', helper.color)
    line.style.setProperty('--soft', helper.soft)
    line.append(make('b', '', helper.name), make('span', '', helper.said))

    return line
  }))
  for (const list of ['#team', '#cards', '#lamps']) {
    [...find(list).children].forEach((item, i) => {
      item.classList.toggle('on', i === turn)
      item.classList.toggle('done', i < turn)
    })
  }
}

let turn = 0

show(turn)
void mount('#bowl', createBowl, {
  seed: 5,
  keep: 5,
  speed: SPEED,
  labels: texts.sortingBowl.captions,
  onTime: (seconds) => {
    const next = STARTS.findLastIndex((start) => seconds >= start)

    if (next === turn) return
    turn = next
    show(turn)
  },
})
