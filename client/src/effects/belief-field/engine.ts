import { createDayPen, DAY } from '../core/daylight'
import { clamp, ease, mix, TAU } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createTicker, warmUp } from '../core/ticker'
import { bullsOf, COLUMNS, countBeliefs, createBelief, PEOPLE, ROUNDS, ROWS, STEPS } from './model'
import type { BeliefFieldParams } from './types'

/** 一格多大；分布圖有幾根長條；一秒走幾步 */
const [CELL, BINS, PACE] = [6.4, 16, 14]
const FIELD = { width: COLUMNS * CELL, height: ROWS * CELL, top: 16 }
/** 容器很扁時分布圖放在右邊，不然放在下面 */
const WIDE = { size: [544, 112], chart: { x: 404, y: 12, width: 140, height: 62 } } as const
const TALL = { size: [FIELD.width, 236], chart: { x: 0, y: 122, width: FIELD.width, height: 78 } } as const
const VOICE_COLORS = [DAY.pink, DAY.teal, DAY.amber, DAY.blue, DAY.violet]
/** 意見的強弱分成幾級來畫，同一級一次填滿 */
const LEVELS = 5

type Labels = NonNullable<BeliefFieldParams['labels']>

/** 一人一個點：看好是綠的、不看好是紅的，意見愈強愈大愈深 */
function drawPeople(ctx: CanvasRenderingContext2D, people: Float32Array) {
  for (const isBull of [false, true]) {
    for (let level = 0; level < LEVELS; level++) {
      const radius = mix(0.9, CELL * 0.43, (level + 0.5) / LEVELS)

      ctx.beginPath()
      for (let i = 0; i < PEOPLE; i++) {
        const opinion = people[i]

        if (opinion > 0 !== isBull || Math.min(LEVELS - 1, Math.floor(Math.abs(opinion) * LEVELS)) !== level) continue

        const [x, y] = [(i % COLUMNS + 0.5) * CELL, FIELD.top + (Math.floor(i / COLUMNS) + 0.5) * CELL]

        ctx.moveTo(x + radius, y)
        ctx.arc(x, y, radius, 0, TAU)
      }
      ctx.fillStyle = translucent(isBull ? DAY.green : DAY.red, mix(0.35, 1, level / (LEVELS - 1)))
      ctx.fill()
    }
  }
}

export default defineSketch<BeliefFieldParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const mono = env.fonts.mono
  const random = createRandom(initial.seed ?? 9)
  const field = createBelief(random, initial.reach ?? 0.7)
  let layout: typeof WIDE | typeof TALL = TALL
  let step = 0
  let past: number[] = []
  let bars = countBeliefs(field.people, BINS)

  const walk = () => {
    field.next()
    step++
    if (step % STEPS) return

    past.push(bullsOf(field.people))
    params().onRound?.(past.length, past[past.length - 1])
    if (past.length < ROUNDS) return

    past = []
    field.restart()
  }
  const advance = createTicker(1 / PACE, walk)

  warmUp(STEPS * 14, walk)

  const drawVoices = () => field.voices.forEach(({ x, y }, i) => {
    const [left, top] = [x * CELL, FIELD.top + y * CELL]

    pen.disc(left, top, 5.4, DAY.card)
    pen.ring(left, top, 5.4, VOICE_COLORS[i], 1.8)
    pen.disc(left, top, 2.2, VOICE_COLORS[i])
  })

  const drawNews = ({ news: lines }: Labels) => {
    const news = field.news()

    if (!news) return

    const [x, y] = [news.x * CELL, FIELD.top + news.y * CELL]
    const color = news.isGood ? DAY.green : DAY.red
    const heard = lines?.[news.isGood ? 1 : 0] ?? []
    const alpha = clamp((20 - news.radius) / 7)

    pen.clip([0, FIELD.top, FIELD.width, FIELD.height], () => {
      pen.ring(x, y, news.radius * CELL, translucent(color, alpha * 0.9), 1.6)
      pen.ring(x, y, Math.max(0, news.radius - 1.6) * CELL, translucent(color, alpha * 0.35), 5)
    })
    if (!heard.length) return

    const says = heard[news.order % heard.length]
    const width = pen.widthOf(says, { size: 9.5, weight: 700 }) + 14
    const left = clamp(x - width / 2, 0, FIELD.width - width)

    ctx.globalAlpha = alpha
    pen.box([left, y - 9, width, 17], { fill: DAY.card, stroke: color, radius: 4 })
    pen.text(says, left + width / 2, y + 3.2, { size: 9.5, weight: 700, color, align: 'center' })
    ctx.globalAlpha = 1
  }

  /** 每一輪一格：看好的多就是綠的，差距愈大顏色愈深 */
  const drawRounds = ({ round = '' }: Labels) => {
    const [y, width] = [FIELD.top + FIELD.height + 5, FIELD.width / ROUNDS]

    for (let i = 0; i < ROUNDS; i++) {
      const lean = (past[i] ?? 0.5) - 0.5

      pen.rect(i * width, y, width - 1.2, 4, i < past.length ? translucent(lean > 0 ? DAY.green : DAY.red, mix(0.35, 1, clamp(Math.abs(lean) * 2.6))) : DAY.line)
    }
    pen.text(fill(round, { round: past.length + 1, total: ROUNDS }), FIELD.width, 9, { align: 'right', color: DAY.dim, font: mono })
  }

  const drawBeliefs = (still: boolean, dt: number, { belief = '', sides = ['', ''] }: Labels) => {
    const { x, y, width, height } = layout.chart
    const counts = countBeliefs(field.people, BINS)
    const most = Math.max(...bars, 1)
    const bulls = bullsOf(field.people)
    const bar = width / BINS
    const split = x + width * (1 - bulls)

    bars = bars.map((count, i) => still ? counts[i] : ease(count, counts[i], dt, 0.15))
    pen.text(belief, x, y + 1, { color: DAY.dim })
    bars.forEach((count, i) => {
      const tall = Math.max(1.5, (height - 14) * count / most)
      const far = Math.abs(i + 0.5 - BINS / 2) / (BINS / 2)

      pen.rect(x + i * bar + 0.7, y + height - tall, bar - 1.4, tall, translucent(i < BINS / 2 ? DAY.red : DAY.green, mix(0.35, 1, far)))
    })
    pen.line([x + width / 2, y + 12], [x + width / 2, y + height], DAY.dim, 1, [2, 2])
    pen.rect(x, y + height + 5, split - x - 1, 4, DAY.red)
    pen.rect(split + 1, y + height + 5, x + width - split - 1, 4, DAY.green)
    pen.text(`${sides[0]} ${Math.round((1 - bulls) * 100)}%`, x, y + height + 22, { color: DAY.red, weight: 700, size: 10.5 })
    pen.text(`${Math.round(bulls * 100)}% ${sides[1]}`, x + width, y + height + 22, { color: DAY.green, weight: 700, size: 10.5, align: 'right' })
  }

  return {
    design: (width, height) => {
      layout = height && width / height > 3 ? WIDE : TALL

      return layout.size
    },
    settle: 1,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()

      advance(dt * speed)
      drawPeople(ctx, field.people)
      drawVoices()
      drawNews(labels)
      drawRounds(labels)
      drawBeliefs(still, dt, labels)
    },
  }
})
