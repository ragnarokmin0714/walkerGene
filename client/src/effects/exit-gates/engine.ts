import { createDeskPen } from '../core/desk'
import { clamp, mix } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { TONE } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { BINS, createRuns, HISTORY, SLOTS, STEPS, type Gate } from './model'
import type { ExitGatesParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [380, 336] as const
const CHART = { left: 0, now: 84, right: 336, top: 30, bottom: 258 }
/** 門外面的長條最長多高（往上下）、多寬（往右） */
const TALL = 22
const WIDE = 40
/** 新的一輪，左邊那段走勢花幾秒畫出來 */
const REVEAL = 0.8
const COLOR: Record<Gate, string> = { top: TONE.green, bottom: TONE.red, time: '#ff9f43' }
const GATES = ['top', 'bottom', 'time'] as const

type Runs = ReturnType<typeof createRuns>['state']

const toX = (step: number): number => mix(CHART.now, CHART.right, step / STEPS)

/** 上下留一點空間給門外的長條 */
const scaleOf = ({ gates: { top, bottom } }: Runs) => (value: number): number =>
  mix(CHART.bottom - TALL - 8, CHART.top + TALL + 8, (value - bottom) / (top - bottom))

/** 還在路上的每一條；會從哪一道門出去，就先染上那道門的顏色。同色的一次畫完 */
function drawFlights({ ctx }: Pen, runs: Runs) {
  const toY = scaleOf(runs)

  for (const gate of GATES) {
    const lines = new Path2D()
    const heads = new Path2D()

    for (const { values, gate: own, age } of runs.flights) {
      if (own !== gate) continue

      const last = Math.min(values.length - 1, Math.floor(age))
      const next = Math.min(values.length - 1, last + 1)
      const [x, y] = [toX(Math.min(age, next)), toY(mix(values[last], values[next], age - last))]

      lines.moveTo(toX(0), toY(values[0]))
      for (let step = 1; step <= last; step++) lines.lineTo(toX(step), toY(values[step]))
      lines.lineTo(x, y)
      heads.rect(x - 1, y - 1, 2, 2)
    }

    ctx.strokeStyle = translucent(COLOR[gate], 0.26)
    ctx.lineWidth = 0.9
    ctx.lineJoin = 'round'
    ctx.stroke(lines)
    ctx.fillStyle = '#ffffff'
    ctx.fill(heads)
  }
}

/** 三道門，以及門外越疊越高的長條 */
function drawGates(pen: Pen, runs: Runs) {
  const { tally, gates } = runs
  const toY = scaleOf(runs)
  const [top, bottom] = [toY(gates.top), toY(gates.bottom)]
  const width = (CHART.right - CHART.now) / BINS
  const most = Math.max(6, ...tally.top, ...tally.bottom)
  const widest = Math.max(6, ...tally.time)
  const slot = (bottom - top) / SLOTS

  for (let i = 0; i < BINS; i++) {
    const x = CHART.now + i * width
    const [up, down] = [tally.top[i] / most * TALL, tally.bottom[i] / most * TALL]

    pen.rect(x + 0.5, top - 1 - up, width - 1, up, translucent(COLOR.top, 0.85))
    pen.rect(x + 0.5, bottom + 1, width - 1, down, translucent(COLOR.bottom, 0.85))
  }

  for (let i = 0; i < SLOTS; i++) {
    pen.rect(CHART.right + 2, bottom - (i + 1) * slot + 0.5, tally.time[i] / widest * WIDE, slot - 1, translucent(COLOR.time, 0.8))
  }

  pen.line([CHART.now, top], [CHART.right, top], COLOR.top, 1.6)
  pen.line([CHART.now, bottom], [CHART.right, bottom], COLOR.bottom, 1.6)
  pen.line([CHART.right, top], [CHART.right, bottom], COLOR.time, 1.6, [4, 3])
}

/** 左邊是已經走過的路，中間那條白線是所有的路的平均 */
function drawLines(pen: Pen, runs: Runs) {
  const { history, tally: { sums, exits }, age } = runs
  const toY = scaleOf(runs)
  const shown = Math.max(2, Math.ceil(HISTORY * clamp(age / REVEAL)))
  const past = history.slice(0, shown).map((value, i): Point => [mix(CHART.left, CHART.now, i / (HISTORY - 1)), toY(value)])
  const done = exits.top + exits.bottom + exits.time

  pen.clip([CHART.left, CHART.top, CHART.now - CHART.left, CHART.bottom - CHART.top], () => pen.poly(past, '#ffffff', 1.6))

  if (done > 20) {
    const mean = Array.from(sums, (sum, step): Point => [toX(step), toY(sum / done)])

    pen.poly(mean, 'rgba(255,255,255,.9)', 2)
  }

  pen.glow(CHART.now, toY(history[HISTORY - 1]), 20, '#fff3d6', 0.85)
  pen.line([CHART.now, CHART.top], [CHART.now, CHART.bottom], 'rgba(213,217,232,.35)', 1, [2, 3])
}

export default defineSketch<ExitGatesParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, TONE.text)
  const { state: runs, advance } = createRuns(
    createRandom(initial.seed ?? 9), clamp(initial.reach ?? 18, 6, 34), clamp(initial.lean ?? 0, -1, 1),
  )

  /** 三道門各占幾成 */
  const drawShares = (names: Record<Gate, string>) => {
    const { exits } = runs.tally
    const total = Math.max(1, exits.top + exits.bottom + exits.time)

    GATES.forEach((gate, i) => {
      const x = i * 128
      const share = exits[gate] / total

      pen.rect(x, 270, 3, 36, COLOR[gate])
      pen.text(names[gate], x + 10, 279, { color: TONE.dim })
      pen.text(`${(share * 100).toFixed(1)}%`, x + 10, 303, { size: 21, color: COLOR[gate], weight: 800 })
    })
  }

  return {
    design: DESIGN,
    // 停用動態時至少走完大半輪，門外的長條才看得出形狀
    settle: 10,
    frame: (_, dt) => {
      const { speed = 1, labels: { title = '', count = '', now = '', note = '', top = '', bottom = '', time = '' } = {} } = params()

      advance(dt * speed)

      const { exits, steps } = runs.tally
      const total = exits.top + exits.bottom + exits.time

      pen.rect(CHART.now, CHART.top, CHART.right - CHART.now, CHART.bottom - CHART.top, 'rgba(92,120,190,.07)')
      ctx.globalCompositeOperation = 'lighter'
      drawFlights(pen, runs)
      ctx.globalCompositeOperation = 'source-over'
      drawGates(pen, runs)
      drawLines(pen, runs)
      drawShares({ top, bottom, time })

      pen.text(title, 0, 12, { color: TONE.dim })
      pen.text(fill(count, { count: total }), DESIGN[0], 12, { color: TONE.cyan, align: 'right' })
      pen.text(now, CHART.now - 6, CHART.bottom - 4, { color: TONE.dim, align: 'right' })
      pen.text(fill(note, { share: `${Math.round(steps / Math.max(1, total) / STEPS * 100)}%` }), 0, 328, { color: TONE.dim })
    },
  }
})
