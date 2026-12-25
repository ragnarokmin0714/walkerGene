import { bezier } from '../core/path'
import { createPen, translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import type { RouterTarget, RouterTask, TaskRouterParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [306, 176] as const
const TASKS: readonly RouterTask[] = [0, 1, 2, 0, 2].map((to) => ({ to }))
const TARGETS: readonly RouterTarget[] = ['#a78bfa', '#4dd8ea', '#5fe3a1'].map((color) => ({ color }))
/** 卡片的左緣、寬、高，以及第一張到最後一張隔多遠 */
const TASK_CARD = { x: 11, width: 128, height: 21, spread: 128.8 }
const TARGET_CARD = { x: 213, width: 83, height: 41, spread: 108 }
const TOP = 13
/** 曲線從這裡出發，在 BEND 轉彎，到這裡為止 */
const [FROM, BEND, TO] = [139, 176, 213]
/** 進同一個目的地的線，上下錯開一點 */
const FAN = 3
const STEP = 1.5
const CARD = '#0b0c11'

/** 第 i 張卡片的上緣：平均分配，只有一張時放最上面 */
const topOf = (i: number, count: number, { spread }: typeof TASK_CARD): number =>
  TOP + i * spread / Math.max(1, count - 1)

/** 一條派工的線與兩個光點 */
function drawWire(pen: Pen, [from, to]: Point, { color, isOn, phase }: { color: string, isOn: boolean, phase: number }) {
  const { ctx } = pen

  ctx.beginPath()
  ctx.moveTo(FROM, from)
  ctx.bezierCurveTo(BEND, from, BEND, to, TO, to)
  ctx.strokeStyle = isOn ? color : translucent(color, 0.32)
  ctx.lineWidth = isOn ? 2.4 : 1.2
  ctx.stroke()

  for (const offset of [0, 0.5]) {
    const k = (phase + offset) % 1

    pen.rect(bezier(k, [FROM, BEND, BEND, TO]) - 3, bezier(k, [from, from, to, to]) - 1.5, 6, 3, '#eeeeff')
  }
}

/** 卡片：平常只有淡淡的底色，輪到它的時候變亮 */
function drawCard(
  pen: Pen, { x, width, height }: typeof TASK_CARD, y: number, { fill, border }: { fill: string, border: string },
) {
  pen.rect(x, y, width, height, CARD)
  pen.box([x + 0.5, y + 0.5, width - 1, height - 1], { fill, stroke: border, radius: 0 })
}

export default defineSketch<TaskRouterParams>(({ ctx, env, initial, params }) => {
  const { tasks = TASKS, targets = TARGETS } = initial
  const pen = createPen(ctx, { font: env.fonts.mono, size: 8.6, color: '#eef0f6', glow: [[0.18, 'b3'], [0.45, '38']] })
  let time = 0
  let current = 0
  const advance = createTicker(STEP, () => {
    current = (current + 1) % tasks.length
  })

  const drawTask = ({ name, to }: RouterTask, i: number) => {
    if (!name) return

    const { color } = targets[to]
    const y = topOf(i, tasks.length, TASK_CARD)
    const isOn = i === current

    drawCard(pen, TASK_CARD, y, { fill: translucent(isOn ? color : '#ffffff', isOn ? 0.45 : 0.03), border: isOn ? color : '#2c2f3a' })
    pen.text(name, TASK_CARD.x + 7, y + 13.6)
  }

  const drawTarget = ({ name, note = '', color }: RouterTarget, i: number) => {
    if (!name) return

    const y = topOf(i, targets.length, TARGET_CARD)
    const isOn = tasks[current].to === i

    drawCard(pen, TARGET_CARD, y, { fill: translucent(color, isOn ? 0.42 : 0.16), border: isOn ? color : translucent(color, 0.7) })
    pen.text(name, TARGET_CARD.x + 8, y + 16, { size: 9.4, weight: 600 })
    pen.text(note, TARGET_CARD.x + 8, y + 29, { size: 9, color })
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step
      advance(step)

      tasks.forEach(({ to }, i) => {
        const from = topOf(i, tasks.length, TASK_CARD) + TASK_CARD.height / 2
        const end = topOf(to, targets.length, TARGET_CARD) + 20 + (i - (tasks.length - 1) / 2) * FAN

        drawWire(pen, [from, end], { color: targets[to].color, isOn: i === current, phase: time * 0.45 + i * 0.13 })
      })

      tasks.forEach(drawTask)
      targets.forEach(drawTarget)
    },
  }
})
