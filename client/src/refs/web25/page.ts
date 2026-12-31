import './hall.css'
import createFlight from '@/effects/card-flight/engine'
import { paintThumb, THUMB } from '@/effects/card-flight/thumbs'
import { createRandom } from '@/effects/core/random'
import createEngraving from '@/effects/engraving/engine'
import { every, find, make, mount, setText } from '../kit'
import { FRIENDS, GOALS, HOURS, LECTURES, STARTS, TOPICS, TOTAL_HOURS } from './data'
import { createPlan } from './plan'

/** 三個地方用同一個種子，清單裡的縮圖飛起來才會是同一批 */
const SEED = 25
const COVERS = LECTURES.map(({ cover }) => cover ?? '')

interface Choice {
  names: readonly string[]
  first?: number
  onPick?: (index: number) => void
}

/** 一排只能選一個的按鈕；選了就通知 */
function chooseOne(selector: string, { names, first = 0, onPick }: Choice) {
  const buttons = names.map((name, i) => {
    const button = make('button', '', name)

    button.setAttribute('type', 'button')
    button.ariaPressed = String(i === first)
    button.addEventListener('click', () => {
      for (const other of buttons) other.ariaPressed = String(other === button)
      onPick?.(i)
    })

    return button
  })

  find(selector).append(...buttons)
}

/* ---------- 講座清單：可以挑主題，也可以搜尋 ---------- */

let topic = 0

function filter() {
  const wanted = find<HTMLInputElement>('#search input').value.trim().toLowerCase()
  let count = 0

  for (const [i, item] of [...find('#grid').children].entries()) {
    const { title, hall, topic: mine } = LECTURES[i]
    const isShown = (topic === 0 || mine === TOPICS[topic]) && `${title} ${hall} ${mine}`.toLowerCase().includes(wanted)

    item.toggleAttribute('hidden', !isShown)
    count += Number(isShown)
  }

  setText('#found', topic === 0 && !wanted ? '12,480' : `${count} here`)
}

function setUpLectures() {
  const random = createRandom(SEED)

  find('#friends').append(...FRIENDS.map((name) => make('li', '', name)))
  find('#grid').append(...LECTURES.map(({ title, hall }, i) => {
    const item = make('li')
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    canvas.width = THUMB.width * 2
    canvas.height = THUMB.height * 2
    canvas.ariaHidden = 'true'
    ctx?.scale(2, 2)
    if (ctx) paintThumb(ctx, 'Inter, sans-serif', random, i, COVERS[i])
    item.append(canvas, make('b', '', title), make('small', '', hall))

    return item
  }))
  chooseOne('#topics', {
    names: TOPICS, onPick: (index) => {
      topic = index
      filter()
    },
  })
  find('#search').addEventListener('input', filter)
  find('#search').addEventListener('submit', (event) => {
    event.preventDefault()
    filter()
    find('#lectures').scrollIntoView({ block: 'start' })
  })
  filter()
}

/* ---------- 學習路線：選的東西會一起改右邊的大綱 ---------- */

const plan = createPlan()
let [goal, hours, typed] = [0, 1, 0]

function showDraft() {
  const { outline } = GOALS[goal]
  const weeks = Math.ceil(TOTAL_HOURS / HOURS[hours])

  setText('#weeks', `${weeks} weeks`)
  setText('#matched', `Matched topics: ${outline.map(([name]) => name).join(', ')}`)
  find('#outline').replaceChildren(...outline.map(([name, title], i) => {
    const row = make('li')
    const [from, to] = [Math.floor(i * weeks / outline.length) + 1, Math.max(1, Math.ceil((i + 1) * weeks / outline.length))]

    row.append(make('b', '', name), make('i', '', from >= to ? `Week ${to}` : `Weeks ${from}–${to}`), make('small', '', title))

    return row
  }))
}

function setUpPath() {
  chooseOne('#starts', { names: STARTS, first: 4 })
  chooseOne('#goals', {
    names: GOALS.map(({ name }) => name), onPick: (index) => {
      goal = index
      typed = 0
      showDraft()
    },
  })
  chooseOne('#hours', {
    names: HOURS.map((count) => `${count} hr`), first: hours, onPick: (index) => {
      hours = index
      showDraft()
    },
  })
  find('#wish').addEventListener('submit', (event) => {
    event.preventDefault()
    plan.build(GOALS[goal], HOURS[hours])
    find('#plan').scrollIntoView({ block: 'start' })
  })
  showDraft()
  setText('#typed', GOALS[goal].wish)
  // 像有人在打字：一個字一個字出來，打完停一下再重來
  every(70, () => {
    const { wish } = GOALS[goal]

    typed = (typed + 1) % (wish.length + 60)
    setText('#typed', wish.slice(0, typed))
  })
}

async function setUpHall() {
  const looks = { light: { ink: '#35275f', paper: '#e6dcfb' }, dark: { ink: '#cdbdf7', paper: '#1d1533' } }
  const canvases = [...document.querySelectorAll<HTMLCanvasElement>('.engraving')]
  const engravings = await Promise.all(canvases.map((canvas) => mount(canvas, createEngraving, { seed: SEED, ...looks.light })))

  find('#dark').addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark')

    find('#dark').ariaPressed = String(isDark)
    for (const engraving of engravings) engraving?.update({ seed: SEED, ...looks[isDark ? 'dark' : 'light'] })
  })
}

document.fonts.load('800 17px Inter').then(setUpLectures, setUpLectures)
setUpPath()
plan.build(GOALS[goal], HOURS[hours])
void setUpHall()
void mount('#flight', createFlight, { seed: SEED, cards: 20, titles: [...COVERS, 'OPEN\nHOURS', '', 'ASK ME', '', 'NIGHT\nCLASS'] })
