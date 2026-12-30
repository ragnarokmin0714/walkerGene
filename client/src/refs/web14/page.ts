import './paper.css'
import { createRandom } from '@/effects/core/random'
import createDashes from '@/effects/drift-dashes/engine'
import createHalftone from '@/effects/halftone-diff/engine'
import createWheel from '@/effects/paper-wheel/engine'
import createTraces from '@/effects/sample-traces/engine'
import createTypewriter from '@/effects/typewriter/engine'
import { every, find, make, mount } from '../kit'

const random = createRandom(7)

const CODE = [
  'papers = load_collection()', 'eqs = extract_equations(papers)', 'inputs = shared_scene()', 'state = method.step(inputs)',
  'check_mass(state, reference)', 'check_stability(state)', 'compare_reference(state)', 'retain_missing_details()',
]
const JOBS = [
  ['build', 'extract the governing equation'], ['read', 'load the shared reference scene'], ['check', 'record boundary conditions'],
  ['build', 'review numerical stability'], ['read', 'flag missing parameters'], ['check', 'compare with the reference'],
  ['build', 'attach source page links'], ['read', 'read one more paper'], ['check', 'check conservation of mass'],
] as const
const ROUTES = ['Capillary', 'Splitting', 'Vortex', 'Page refs', 'Missing']
const WORDS = ['read', 'build', 'review', 'check']
const [FEED_ROWS, METHODS, SCENES] = [9, 11, 14]

let line = 48

function nextJob(): HTMLElement {
  const [kind, text] = JOBS[line % JOBS.length]
  const row = make('li')

  row.append(make('i', '', String(line).padStart(3, '0')), make('b', '', kind), make('span', '', text))
  line++

  return row
}

/** 走到第幾站就把那一格塗黑；每一列的進度不同 */
function moveRoutes(tick: number): void {
  find('#routes tbody').replaceChildren(...ROUTES.map((name, i) => {
    const row = make('tr')
    const at = (tick + i * 2) % 5

    row.append(...[name, 'extract', 'adapt', 'inspect'].map((text, k) => make('td', k === at ? 'on' : k < at ? 'done' : '', text)))

    return row
  }))
}

function moveReaders(): void {
  for (const bar of document.querySelectorAll<HTMLElement>('#readers i')) {
    const next = Number(bar.dataset.full) + random.range(0.02, 0.2)
    const full = next > 1 ? 0.05 : next

    bar.dataset.full = String(full)
    bar.style.setProperty('--full', String(full))
  }
}

find('#feed').append(...Array.from({ length: FEED_ROWS }, nextJob))
find('#readers').append(...Array.from({ length: 12 }, (_, i) => {
  const row = make('li')
  const bar = make('i')

  bar.dataset.full = String(random.next())
  row.append(make('b', '', String(i + 1).padStart(2, '0')), make('span', '', WORDS[i % WORDS.length]), bar)

  return row
}))
find('#index').append(...Array.from({ length: METHODS }, (_, i) => {
  const row = make('li')

  row.append(make('b', '', `M${String(i + 1).padStart(2, '0')}`))
  row.append(...Array.from({ length: SCENES }, () => {
    const cell = make('i')

    cell.style.opacity = random.pick(['0.12', '0.35', '0.6', '0.9'])

    return cell
  }))
  row.append(make('span', '', random.next() < 0.7 ? 'match' : 'review'))

  return row
}))
moveRoutes(1)
moveReaders()

void mount('#wheel', createWheel, { seed: 5, words: CODE })
void mount('#dashes', createDashes, { seed: 5, steps: ['advect', 'project', 'renew'] })
void mount('#code', createTypewriter, { lines: CODE, speed: 18, color: '#141414', prompt: '' })
void mount('#halftone', createHalftone, { seed: 5, labels: { left: 'reference', right: 'implementation', diff: 'local difference' } })
void mount('#traces', createTraces, { seed: 9, names: ['mass', 'stability', 'residual'] })

let tick = 1

every(900, () => {
  const feed = find('#feed')

  feed.firstElementChild?.remove()
  feed.append(nextJob())
  moveReaders()
  tick++
  if (tick % 2) moveRoutes(tick >> 1)
  document.querySelectorAll('#index li').forEach((row, i) => row.classList.toggle('on', i === tick % METHODS))
})
