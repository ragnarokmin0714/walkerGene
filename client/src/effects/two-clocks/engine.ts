import { COOL, createDeskPen } from '../core/desk'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { amountOn, blocksOf, type Block } from './ledger'
import type { TwoClocksParams } from './types'

const DESIGN = [341, 262] as const
/** 圖的左緣、寬、底、高 */
const PLOT = { x: 45, width: 283, floor: 189, height: 176 }
const [LEFT, RIGHT] = [11, 330]
/** 每一種答案一個顏色：平常的，以及十字線在上面時的 */
const COLORS = [
  ['#22354a', '#4a6d92'], ['#3a3520', '#7d6d33'], ['#1c3a2b', '#2f7550'], ['#3a2930', '#8a4d58'], ['#26343a', '#4c666f'],
] as const
const CURSOR = 7

export default defineSketch<TwoClocksParams>(({ ctx, env, initial, params }) => {
  const { entries, days } = initial
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const { blocks, sinceDates, knownDates } = blocksOf(entries, days)
  const amounts = [...new Set(blocks.map(({ amount }) => amount))]
  let time = 0

  const toX = (day: number): number => PLOT.x + day / days * PLOT.width
  const toY = (day: number): number => PLOT.floor - day / days * PLOT.height

  const drawBlock = ({ since, until, known, outdated, amount }: Block, [day, seen]: readonly [number, number]) => {
    const [x0, x1, y0, y1] = [toX(since), toX(until), toY(outdated), toY(known)]
    const isChosen = day >= since && day < until && seen >= known && seen < outdated
    const [plain, bright] = COLORS[amounts.indexOf(amount) % COLORS.length]

    pen.rect(x0 + 0.7, y0 + 0.7, x1 - x0 - 1.4, y1 - y0 - 1.4, isChosen ? bright : plain)
    pen.text(String(amount), (x0 + x1) / 2, (y0 + y1) / 2 + 4, { size: 11, align: 'center' })
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, dayName = String, labels = {} } = params()
      const quiet = { size: 7.8, color: COOL.dim, weight: 400 }
      const heading = { size: 8.6, color: COOL.gold }

      time += dt * speed

      const day = days * (0.5 + 0.46 * Math.sin(time * 0.53) * Math.cos(time * 0.17 + 1))
      const seen = days * (0.5 + 0.47 * Math.sin(time * 0.37 + 2))
      const [x, y] = [toX(day), toY(seen)]

      for (const block of blocks) drawBlock(block, [day, seen])

      pen.text(labels.known ?? '', LEFT, 11, heading)
      for (const known of knownDates) pen.text(dayName(known), 40, toY(known) + 1, { ...quiet, align: 'right' })
      pen.text(dayName(days - 1), 40, toY(days) + 14, { ...quiet, align: 'right' })
      for (const since of sinceDates) {
        // 最左邊的日期往右移，才不會和縱軸的字擠在一起
        pen.text(dayName(since), toX(since) + (since ? 0 : 10), 203, { ...quiet, size: 8, align: 'center' })
      }
      pen.text(labels.since ?? '', 328, 214, { ...heading, align: 'right' })

      pen.line([toX(0), y], [toX(days), y], '#fff', 1.2)
      pen.line([x, toY(0)], [x, toY(days)], '#fff', 1.2)
      pen.rect(x - CURSOR / 2, y - CURSOR / 2, CURSOR, CURSOR, '#fff')
      pen.line([LEFT, 221], [RIGHT, 221], COOL.line)

      const [since, known] = [Math.floor(day), Math.floor(seen)]

      pen.text(fill(labels.question ?? '', { since: dayName(since), known: dayName(known) }), LEFT, 237)
      pen.text(String(amountOn(entries, since, known)), RIGHT, 239, {
        size: 16, color: COOL.blue, align: 'right', font: env.fonts.display,
      })
      pen.text(labels.note ?? '', LEFT, 253, { size: 8.6, color: COOL.dim, weight: 400 })
    },
  }
})
