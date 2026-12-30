import { clamp, ease, mix } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker } from '../core/ticker'
import type { MemoryScanParams } from './types'

const DESIGN = [300, 372] as const
const [WIDTH] = DESIGN
const GRID = { x: 0, y: 54, columns: 12, rows: 13, width: 25, height: 16 }
const CELLS = GRID.columns * GRID.rows
const LIST = { y: 272, line: 19 }
/** 每次掃描時的血量，以及還剩幾個位址；最後一次只剩一個 */
const SCANS = [
  { value: 100, left: 1204318, marked: 96 },
  { value: 85, left: 3412, marked: 34 },
  { value: 62, left: 27, marked: 9 },
  { value: 41, left: 1, marked: 1 },
] as const
/** 掃完一次要幾秒、看完再等下一擊要幾秒、鎖住之後演幾秒 */
const SWEEP = 1.7
const WAIT = 1
const LOCKED = 6
const ROUND = SWEEP + WAIT
/** 鎖住之後每隔幾秒又被打一下；數字不會少 */
const HIT = 1.3

const hex = (value: number): string => value.toString(16).toUpperCase().padStart(2, '0')

/** 每一格的內容，以及它在第幾次掃描被剔除；要找的那一格永遠留著 */
function createMemory(random: Random) {
  const target = 5 * GRID.columns + 7
  const order = Array.from({ length: CELLS }, (_, i) => ({ i, key: i === target ? -1 : random.next() }))
    .sort((a, b) => a.key - b.key)
    .map(({ i }) => i)
  const rank = new Array<number>(CELLS)

  order.forEach((cell, place) => {
    rank[cell] = place
  })

  return { target, rank, bytes: Array.from({ length: CELLS }, () => random.index(256)) }
}

/** 遊戲畫面上的血條；鎖住之後套上一個框 */
function drawHealth(pen: Pen, value: number, { name, isLocked, flash }: { name: string, isLocked: boolean, flash: number }) {
  const color = isLocked ? PAPER.blue : value > 60 ? PAPER.green : PAPER.wine

  pen.text(name, 0, 14, { size: 11, weight: 700 })
  pen.text(String(Math.round(value)), WIDTH, 16, { size: 17, weight: 800, align: 'right', color })
  pen.box([0.5, 24.5, WIDTH - 1, 15], { fill: PAPER.card, stroke: isLocked ? PAPER.blue : 'rgba(74,68,40,.35)', radius: 2, lineWidth: isLocked ? 2 : 1 })
  pen.rect(2.5, 26.5, (WIDTH - 5) * value / 100, 11, color)
  for (let x = 30; x < WIDTH; x += 30) pen.line([x, 26], [x, 38], 'rgba(248,244,219,.55)')
  if (flash > 0) pen.rect(0, 24, WIDTH, 16, translucent(PAPER.wine, flash * 0.55))
}

interface Look {
  /** 這一輪掃到第幾格 */
  swept: number
  step: number
  isLocked: boolean
  value: number
  time: number
}

function drawGrid(pen: Pen, { target, rank, bytes }: ReturnType<typeof createMemory>, { swept, step, isLocked, value, time }: Look) {
  const before = step ? SCANS[step - 1].marked : CELLS

  for (let i = 0; i < CELLS; i++) {
    const [x, y] = [GRID.x + i % GRID.columns * GRID.width, GRID.y + Math.floor(i / GRID.columns) * GRID.height]
    const isIn = rank[i] < (i < swept ? SCANS[step].marked : before)
    const isTarget = i === target
    const isFinal = isTarget && SCANS[step].marked === 1 && i < swept

    if (isFinal) {
      pen.disc(x + 11.5, y + 8, 19 + 3 * Math.sin(time * 4), translucent(isLocked ? PAPER.blue : PAPER.magenta, 0.18))
      pen.box([x - 1.5, y - 0.5, GRID.width, GRID.height + 1], { fill: isLocked ? PAPER.blue : PAPER.magenta, radius: 2 })
    } else if (isIn && (step || i < swept)) {
      pen.rect(x, y + 1, GRID.width - 2, GRID.height - 2, translucent(PAPER.magenta, 0.2))
    }

    pen.text(hex(isTarget ? Math.round(value) : bytes[i]), x + 11.5, y + 12, {
      size: 9.8, align: 'center', color: isFinal ? '#fff' : isIn && step ? '#8f1874' : isIn ? '#5f5b49' : PAPER.faint, weight: isFinal || isIn && step ? 800 : 500,
    })
  }

  if (swept >= CELLS) return

  const y = GRID.y + Math.floor(swept / GRID.columns) * GRID.height

  pen.rect(0, y, WIDTH, GRID.height, translucent(PAPER.blue, 0.2))
  pen.rect(swept % GRID.columns * GRID.width, y, 3, GRID.height, PAPER.blue)
}

/** 下面的清單：每掃一次，剩下的位址少一大截；長條用對數畫，不然只看得到第一條 */
function drawScans(pen: Pen, step: number, progress: number, label: string) {
  SCANS.forEach(({ value, left }, i) => {
    if (i > step) return

    const y = LIST.y + i * LIST.line
    const share = i < step ? 1 : progress
    const from = i ? SCANS[i - 1].left : 4_200_000
    const count = Math.round(Math.exp(mix(Math.log(from), Math.log(left), share)))

    pen.rect(0, y + 14, WIDTH, 2.5, PAPER.card)
    pen.rect(0, y + 14, WIDTH * Math.max(0.012, Math.log(count) / Math.log(4_200_000)), 2.5, i === step ? PAPER.magenta : PAPER.faint)
    pen.text(fill(label, { step: i + 1, value }), 0, y + 10, { size: 10, color: i === step ? PAPER.ink : PAPER.dim, weight: i === step ? 700 : 500 })
    pen.text(count.toLocaleString('en'), WIDTH, y + 10, { size: 10.5, align: 'right', color: i === step ? '#8f1874' : PAPER.dim, weight: 800 })
  })
}

export default defineSketch<MemoryScanParams>(({ ctx, env, initial, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 6)
  const memory = createMemory(random)
  const flicker = createTicker(0.08, () => {
    for (let i = 0; i < 5; i++) memory.bytes[random.index(CELLS)] = random.index(256)
  })
  let time = 0
  let clock = 0
  let value: number = SCANS[0].value

  return {
    design: DESIGN,
    // 停用動態時停在找到的那一刻
    settle: ROUND * SCANS.length - 0.4,
    frame: ({ still }, dt) => {
      const { speed = 1, labels: { value: name = '', scan = '', found = '', locked = '' } = {} } = params()

      time += dt
      clock = (clock + dt * speed) % (ROUND * SCANS.length + LOCKED)
      flicker(dt * speed)

      const step = Math.min(SCANS.length - 1, Math.floor(clock / ROUND))
      const progress = clamp((clock - step * ROUND) / SWEEP)
      const since = clock - ROUND * SCANS.length
      const isLocked = since > 0
      const goal = isLocked ? 100 : SCANS[step].value

      value = still ? goal : ease(value, goal, dt, 0.16)

      const hit = isLocked ? since % HIT : clock % ROUND

      drawHealth(pen, value, { name, isLocked, flash: step || isLocked ? clamp(1 - hit * 4) : 0 })
      drawGrid(pen, memory, { swept: Math.floor(progress * CELLS), step, isLocked, value, time })
      drawScans(pen, step, progress, scan)
      if (progress < 1 || step < SCANS.length - 1) return

      pen.box([0.5, 349, WIDTH - 1, 22], { fill: isLocked ? PAPER.blue : PAPER.magenta, radius: 2 })
      pen.text(isLocked ? locked : found, WIDTH / 2, 364, { size: 11, align: 'center', color: '#fff', weight: 800 })
    },
  }
})
