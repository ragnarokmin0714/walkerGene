import { find, make, setText } from '../kit'
import { TOTAL_HOURS, type Goal } from './data'

/** 每一課要做的事 */
const TASKS = ['Watch the lecture', 'Take notes in your own words'] as const

const boxes = () => [...find('#steps').querySelectorAll('input')]

/** 重新數一次做完幾項，順便找出下一項 */
function count() {
  const all = boxes()
  const done = all.filter(({ checked }) => checked).length
  const next = all.find(({ checked }) => !checked)
  const progress = find<HTMLProgressElement>('#progress')

  progress.max = all.length
  progress.value = done
  setText('#done', `${done} / ${all.length}`)
  setText('#next', next?.dataset.name ?? 'All done. Well walked.')
  find('#start').toggleAttribute('disabled', !next)
  for (const step of find('#steps').children) {
    const mine = [...step.querySelectorAll('input')]

    setText('summary i', `${mine.filter(({ checked }) => checked).length} / ${mine.length}`, step)
  }
}

function taskOf(text: string, title: string) {
  const [label, input] = [make('label'), document.createElement('input')]

  input.type = 'checkbox'
  input.dataset.name = `${title}: ${text.toLowerCase()}`
  label.append(input, make('span', '', text))

  return label
}

/** 一課一個可以打開的段落；第一課先打開，最後一課多一件事 */
function stepOf({ wish, outline }: Goal, i: number) {
  const [name, title] = outline[i]
  const step = make('details')
  const [summary, why] = [make('summary'), make('p', 'why')]

  step.toggleAttribute('open', i === 0)
  summary.append(make('b', '', String(i + 1)), make('span', '', name), make('i'))
  why.append(make('b', '', 'Why this step'), ` It gets you closer to “${wish.toLowerCase()}”.`)
  step.append(summary, why, ...TASKS.map((task) => taskOf(task, title)))
  if (i === outline.length - 1) step.append(taskOf('Show someone what you made', title))

  return step
}

/** 排好的課表：打勾就會更新左邊的進度 */
export function createPlan() {
  find('#steps').addEventListener('change', count)
  find('#start').addEventListener('click', () => {
    const next = boxes().find(({ checked }) => !checked)

    if (!next) return

    next.checked = true
    next.closest('details')?.setAttribute('open', '')
    count()
  })

  return {
    build: (goal: Goal, hours: number) => {
      setText('#sentence', `${goal.wish}, at ${hours} hours a week.`)
      setText('#length', String(Math.ceil(TOTAL_HOURS / hours)))
      find('#steps').replaceChildren(...goal.outline.map((_, i) => stepOf(goal, i)))
      count()
    },
  }
}
