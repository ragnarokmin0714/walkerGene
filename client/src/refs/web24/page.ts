import './terminal.css'
import { every, find, make, setText } from '../kit'
import { TOOLS } from './tools'
import { drawWord } from './word'

const STEP_MS = 420
/** 一個工具在大畫面上停幾步 */
const STEPS = 22

let turn = 0
let step = 0
let running: Awaited<ReturnType<(typeof TOOLS)[number]['start']>> = null

function canvasOf(label: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')

  canvas.role = 'img'
  canvas.ariaLabel = label

  return canvas
}

/** 大畫面換成第幾個工具：舊的先停掉，再放新的畫布 */
async function show(next: number): Promise<void> {
  const { name, job, log, start } = TOOLS[next]
  const canvas = canvasOf(`${name}: ${job}`)

  turn = next
  step = 0
  running?.destroy()
  running = null
  setText('#title', name)
  setText('#note', job)
  setText('#about', `${name}: ${job}.`)
  find('#steps').replaceChildren(...log.map(([, text]) => make('li', '', text)))
  setText('#now', name)
  setText('#count', next ? `tool ${next}/${TOOLS.length - 1}` : 'warming up')
  find('#log').replaceChildren()
  find('#stage').replaceChildren(canvas)
  document.querySelectorAll('#tiles button').forEach((tile, i) => {
    tile.classList.toggle('on', i + 1 === next)
    tile.ariaPressed = String(i + 1 === next)
  })

  const instance = await start(canvas, true)

  // 等待的時候又按了別的，這一個就不要了
  if (turn === next) running = instance
  else instance?.destroy()
}

function advance(): void {
  const { log, prompt } = TOOLS[turn]

  step++
  setText('#prompt', prompt.slice(0, step * 3))
  find('#meter').style.setProperty('--full', String(Math.min(1, step / STEPS)))

  const line = log[step / 4 - 1]

  if (line) {
    const row = make('li')

    row.append(make('b', '', line[0]), make('span', '', line[1]))
    find('#log').append(row)
  }

  if (step >= STEPS) void show((turn + 1) % TOOLS.length)
}

find('#tiles').append(...TOOLS.slice(1).map(({ name, job, isSquare, start }, i) => {
  const tile = make('button')
  const canvas = canvasOf(`${name}: ${job}`)
  const picture = make('div', isSquare ? 'square' : '')
  const label = make('span')

  tile.setAttribute('type', 'button')
  label.append(make('b', '', name), make('small', '', job))
  picture.append(canvas)
  tile.append(picture, label)
  tile.addEventListener('click', () => void show(i + 1))
  void start(canvas, false)

  return tile
}))
drawWord(find<HTMLCanvasElement>('#word'))
void show(0)
every(STEP_MS, advance)
