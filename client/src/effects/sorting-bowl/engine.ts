import { createLayer } from '../core/layer'
import { clamp, ease, smooth, TAU } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { drawKeeper, drawNote, INK, paintBody, TINTS } from './bowl'
import { createNotes, MOUTH, NOTES, OVER, placeOf, POURED, remaining, SORTED, type Placed } from './model'
import type { SortingBowlParams } from './types'

const DESIGN = [388, 340] as const
const GREY = '#a29d8f'
const GOLD = '#f0b429'

export default defineSketch<SortingBowlParams>(({ ctx, env, initial, params }) => {
  const pen = createPen(ctx, { font: env.fonts.sans, size: 11, color: INK, weight: 700, glow: [[0.3, '99'], [0.6, '2c']] })
  const random = createRandom(initial.seed ?? 5)
  const keep = initial.keep ?? 5
  const deal = () => createNotes(random, TINTS.length, keep)
  const body = createLayer(...DESIGN)
  let notes = deal()
  let time = 0
  let look = 0

  /** 留下來的那幾張變成金色的六角形，排在碗口 */
  const drawKept = (k: number) => {
    const gap = Math.min(50, MOUTH.rx * 1.7 / keep)

    for (let i = 0; i < keep; i++) {
      const pop = clamp(k * (1 + keep * 0.25) - i * 0.25)
      const [x, y] = [MOUTH.x + (i - (keep - 1) / 2) * gap, MOUTH.y + (i % 2 ? 5 : -5)]
      const radius = 14 * smooth(pop) * (1 + 0.25 * Math.sin(pop * Math.PI))

      if (radius < 0.5) continue

      ctx.beginPath()
      for (let corner = 0; corner < 6; corner++) ctx.lineTo(x + Math.cos(corner / 6 * TAU) * radius, y + Math.sin(corner / 6 * TAU) * radius)
      ctx.closePath()
      ctx.fillStyle = GOLD
      ctx.fill()
      ctx.strokeStyle = '#a87400'
      ctx.lineWidth = 1.4
      ctx.lineJoin = 'round'
      ctx.stroke()
      pen.text(String(i + 1), x, y + 4.2, { align: 'center', size: 12, weight: 800 })
    }
  }

  /** 碗外面的數字和那個小傢伙 */
  const drawFront = (labels: NonNullable<SortingBowlParams['labels']>, ratio: number) => {
    const isDone = time >= SORTED
    const count = isDone ? keep : remaining(notes, time)
    const template = isDone ? labels.kept : time < POURED ? labels.poured : labels.left

    ctx.drawImage(body(0, ratio, paintBody), 0, 0, ...DESIGN)
    ctx.beginPath()
    ctx.ellipse(MOUTH.x, MOUTH.y, MOUTH.rx, MOUTH.ry, 0, 0, Math.PI)
    ctx.strokeStyle = INK
    ctx.lineWidth = 4
    ctx.stroke()
    drawKeeper(ctx, [MOUTH.x, MOUTH.y + 33], look, time, isDone)

    const text = fill(template ?? '', { count })

    ctx.font = `800 13px ${env.fonts.sans}`

    const width = ctx.measureText(text).width + 22

    pen.box([MOUTH.x - width / 2, MOUTH.y + 57, width, 23], { fill: INK, radius: 11.5 })
    pen.text(text, MOUTH.x, MOUTH.y + 73, { align: 'center', size: 13, weight: 800, color: '#fff' })
  }

  /** 看著剛剛跳出去的那一張 */
  const follow = (dt: number) => {
    const last = notes.findLast(({ leave }) => leave !== null && leave <= time)
    const side = last && time < SORTED ? (last.rest[0] < MOUTH.x ? -1 : 1) : 0

    look = ease(look, side, dt, 0.09)
  }

  return {
    design: DESIGN,
    // 停在剛看完的時候：碗裡只剩留下來的，下面堆滿了
    settle: SORTED + 1.4,
    frame: ({ ratio }, dt) => {
      const { speed = 1, labels = {}, onTime } = params()

      time += dt * speed
      if (time > OVER) {
        time = 0
        notes = deal()
      }
      onTime?.(time)
      follow(dt * speed)

      const placed = notes.map((note) => ({ note, spot: placeOf(note, time) }))
      const isGone = ({ leave }: (typeof notes)[number]) => leave !== null && time >= leave
      const paint = (where: Placed['where']) => placed.forEach(({ note, spot }) => {
        if (spot?.where !== where || (note.leave === null && time > SORTED)) return
        drawNote(ctx, spot, isGone(note) ? GREY : TINTS[note.tint])
      })
      // 收場時整堆淡掉
      const fade = clamp((OVER - time) / 0.6)

      ctx.globalAlpha = fade
      paint('heap')
      if (time > SORTED) pen.text(fill(labels.heap ?? '', { count: NOTES - keep }), MOUTH.x, 246, { align: 'center', size: 11.5, color: '#6d675a' })
      ctx.globalAlpha = 1
      ctx.beginPath()
      ctx.ellipse(MOUTH.x, MOUTH.y, MOUTH.rx, MOUTH.ry, 0, 0, TAU)
      ctx.fillStyle = '#fff6d8'
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 4
      ctx.stroke()
      paint('bowl')
      ctx.globalAlpha = fade
      if (time > SORTED) drawKept(clamp((time - SORTED) / 1.1))
      ctx.globalAlpha = 1
      drawFront(labels, ratio)
      paint('air')
    },
  }
})
