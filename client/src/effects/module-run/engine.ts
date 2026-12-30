import { clamp } from '../core/math'
import { createPen, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import type { ModuleRunParams } from './types'

const DESIGN = [300, 372] as const
const [WIDTH, HEIGHT] = DESIGN
/** 上面一排編號，十個一排 */
const CHIP = { columns: 10, size: 26, gap: 4.4 }
const SCREEN = { y: 74, padding: 12, line: 19.5, first: 104 }
/** 紙面上的小終端機，和看板上其他螢幕同色 */
const TERMINAL = { back: '#201418', text: '#f3ead6', dim: '#a8958f' }
const COLORS = ['#e868e8', '#d1268c', '#a01f3c', '#b35a2c', '#4b9a2b', '#46b588', '#4d93bd', '#9a55e0'] as const
/** 三輪的結果各用什麼顏色：只是看看、改了、沒有變 */
const RESULTS = ['#7fb7dc', '#f0a24c', '#7ed09b'] as const
/** 每秒打幾個字、一個模組跑多久、每一輪跑完停多久 */
const TYPING = 22
const EACH = 0.42
const REST = 2.2

type Module = ModuleRunParams['modules'][number]

/** 每一輪分成打指令、一個一個跑、停下來看結果 */
function momentAt(clock: number, commands: ModuleRunParams['commands'], count: number) {
  let left = clock

  for (const [round, command] of commands.entries()) {
    const typing = command.length / TYPING + 0.4
    const length = typing + count * EACH + REST

    if (left < length || round === commands.length - 1) {
      return { round, letters: Math.floor(left * TYPING), done: clamp((left - typing) / EACH, 0, count), isOver: left >= length }
    }

    left -= length
  }

  return { round: 0, letters: 0, done: 0, isOver: true }
}

type Moment = ReturnType<typeof momentAt>

/** 編號格子：跑完的塗滿，正在跑的框起來，要指名才裝的只留外框 */
function drawChips(pen: Pen, modules: readonly Module[], { done, round }: Moment, time: number) {
  let order = -1

  modules.forEach(({ isManual }, i) => {
    if (!isManual) order++

    const [x, y] = [i % CHIP.columns * (CHIP.size + CHIP.gap), Math.floor(i / CHIP.columns) * (CHIP.size + CHIP.gap)]
    const isDone = !isManual && order < Math.floor(done)
    const isNow = !isManual && order === Math.floor(done) && done > 0
    const color = COLORS[order % COLORS.length]
    const isFilled = isDone && round > 0

    pen.box([x + 0.5, y + 0.5, CHIP.size - 1, CHIP.size - 1], {
      fill: isFilled ? color : '#e2ddc2',
      stroke: isManual ? 'rgba(74,68,40,.2)' : isNow || isDone ? color : 'rgba(74,68,40,.35)',
      radius: 2,
      lineWidth: isNow || isDone ? 2 : 1,
    })
    if (isNow && time % 0.4 < 0.2) pen.box([x + 4, y + 4, CHIP.size - 8, CHIP.size - 8], { fill: color, radius: 1 })
    pen.text(String(i + 1), x + CHIP.size / 2, y + 17, {
      size: 10.5, align: 'center', weight: 700, color: isFilled ? '#fff' : isManual ? '#aca78c' : '#17140f',
    })
  })
}

function drawScreen(pen: Pen, names: readonly string[], { round, letters, done }: Moment, { commands, labels }: ModuleRunParams, time: number) {
  const { padding, line, first } = SCREEN
  const command = commands[round]
  const isTyping = letters < command.length
  const finished = Math.floor(done)

  pen.box([0, SCREEN.y, WIDTH, HEIGHT - SCREEN.y], { fill: TERMINAL.back, radius: 3 })
  pen.text('$', padding, first, { color: '#e868e8', weight: 800 })
  pen.text(command.slice(0, letters), padding + 14, first, { color: TERMINAL.text, weight: 700 })
  if (isTyping && time % 0.8 < 0.5) pen.rect(padding + 15 + pen.ctx.measureText(command.slice(0, letters)).width, first - 10, 7, 13, TERMINAL.text)

  names.forEach((name, i) => {
    if (i > finished || done <= 0) return

    const y = first + (i + 1) * line + 4
    const color = COLORS[i % COLORS.length]

    if (i === finished) pen.rect(4, y - 13, WIDTH - 8, line - 2, 'rgba(243,234,214,.1)')
    pen.rect(padding, y - 9, 5, 10, color)
    pen.text(name, padding + 14, y, { color: TERMINAL.text })
    pen.text(i < finished ? labels?.results?.[round] ?? '' : '…', WIDTH - padding, y, { align: 'right', color: i < finished ? RESULTS[round] : TERMINAL.dim, weight: 700 })
  })
  if (finished < names.length) return

  pen.line([padding, HEIGHT - 39], [WIDTH - padding, HEIGHT - 39], 'rgba(243,234,214,.22)')
  pen.text(fill(labels?.summary?.[round] ?? '', { count: round === 2 ? 0 : names.length }), padding, HEIGHT - 17, { size: 11.5, color: RESULTS[round], weight: 800 })
}

export default defineSketch<ModuleRunParams>(({ ctx, env, params }) => {
  const pen = createPen(ctx, { font: env.fonts.mono, size: 10.8, color: TERMINAL.text, glow: [[0.3, 'aa'], [0.6, '33']] })
  let time = 0
  let clock = 0

  return {
    design: DESIGN,
    // 停用動態時停在第一輪跑完
    settle: 6.2,
    frame: (_, dt) => {
      const all = params()
      const names = all.modules.filter(({ isManual }) => !isManual).map(({ name }) => name)
      const moment = momentAt(clock, all.commands, names.length)

      time += dt
      clock = moment.isOver ? 0 : clock + dt * (all.speed ?? 1)
      drawChips(pen, all.modules, moment, time)
      drawScreen(pen, names, moment, all, time)
    },
  }
})
