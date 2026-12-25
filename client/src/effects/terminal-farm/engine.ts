import { createPen, translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import type { TerminalFarmParams } from './types'

const DESIGN = [302, 190] as const
const COLUMNS = 5
const COUNT = 20
const CELL = { width: 60.4, height: 46.4 }
/** 每台顯示四行，最後一行正在打字；一行最多十四個字 */
const ROWS = 4
const COLUMNS_OF_TEXT = 14
/** 寫、測試、完成 */
const COLORS = ['#4dd8ea', '#ffd24d', '#5fe3a1']
/** 一開始大多還在寫 */
const START = [0, 0, 0, 1, 2]
const STEP = 0.12
/** 每一步打幾個字；打滿之後停一下再換行 */
const TYPED = 1.6
const FULL = 16

interface Terminal {
  state: number
  /** 目前從第幾行開始顯示 */
  line: number
  /** 再過幾秒換狀態 */
  left: number
  typed: number
}

const createTerminal = (random: Random, count: number): Terminal => ({
  state: random.pick(START),
  line: random.index(count - ROWS),
  left: random.range(0, 3),
  typed: random.range(0, 12),
})

function drawTerminal(
  pen: Pen, { state, line, typed }: Terminal, i: number, { lines, states }: Pick<TerminalFarmParams, 'lines' | 'states'>,
) {
  const x = i % COLUMNS * CELL.width
  const y = Math.floor(i / COLUMNS) * CELL.height
  const color = COLORS[state]

  pen.rect(x, y, 58, 44, '#07080c')
  pen.rect(x, y, 58, 9.6, translucent(color, 0.34))
  pen.box([x + 0.5, y + 0.5, 57, 43], { stroke: translucent(color, 0.8), radius: 0, lineWidth: 0.9 })
  pen.text(String(i + 1).padStart(2, '0'), x + 3.5, y + 7.4, { size: 6.4, color: '#fff', weight: 600 })
  if (states) pen.text(states[state], x + 54.5, y + 7.4, { size: 6, color, align: 'right', weight: 600 })

  for (let row = 0; row < ROWS; row++) {
    const isLast = row === ROWS - 1
    const text = lines[line + row].slice(0, isLast ? Math.floor(typed) : COLUMNS_OF_TEXT)

    pen.text(text, x + 4, y + 17 + row * 7, { color: isLast ? color : '#6d7180' })
  }
}

export default defineSketch<TerminalFarmParams>(({ ctx, env, initial, params }) => {
  const { seed = 5, lines } = initial
  const random = createRandom(seed)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 5.4, color: '#6d7180', glow: [[0.18, 'b3'], [0.45, '38']] })
  const terminals = Array.from({ length: COUNT }, () => createTerminal(random, lines.length))
  const advance = createTicker(STEP, () => {
    for (const terminal of terminals) {
      terminal.typed += TYPED
      terminal.left -= STEP

      if (terminal.left < 0) {
        terminal.left = random.range(1.5, 5)
        terminal.state = (terminal.state + 1) % COLORS.length
      }

      if (terminal.typed > FULL) {
        terminal.typed = 0
        terminal.line = (terminal.line + 1) % (lines.length - ROWS)
      }
    }
  })

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, states } = params()

      advance(dt * speed)
      terminals.forEach((terminal, i) => drawTerminal(pen, terminal, i, { lines, states }))
    },
  }
})
