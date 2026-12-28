import { createDeskPen, WARM } from '../core/desk'
import { clamp, ease } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { AHEAD, createRounds, METHODS, PAST, ROUNDS, type Round } from './model'
import type { ForecastRaceParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const CHART = { top: 16, height: 122, now: 236 }
const BARS = { top: 160, pitch: 19, x: 96, width: 184, height: 11 }
const COLORS = ['#d8d2c6', WARM.cyan, '#a884e0', WARM.orange]
/** 一次考試幾秒，前面這麼多秒在揭曉 */
const EACH = 2.4
const REVEAL = 1.7
const FOLLOW = 0.25
/** 九成落在幾個標準差以內 */
const NINETY = 1.645

/** 以今天的價格為中心，最大的起伏剛好放得下 */
function scaleOf({ past, future }: Round) {
  const now = past[PAST - 1]
  const reach = 1.12 * Math.max(0.12, ...past.concat(future).map((value) => Math.abs(value - now)))

  return (value: number) => CHART.top + CHART.height * clamp(0.5 - (value - now) / reach / 2)
}

const pastX = (day: number): number => day / (PAST - 1) * CHART.now
const nextX = (day: number): number => CHART.now + day / AHEAD * (WIDTH - CHART.now)

/** 今天之後可能的範圍：越遠越寬，和天數的平方根成正比 */
function drawCone(pen: Pen, { past, daily }: Round, toY: (value: number) => number) {
  const now = past[PAST - 1]
  const edge = (side: number) => Array.from({ length: AHEAD + 1 }, (_, day): Point =>
    [nextX(day), toY(now + side * NINETY * daily * Math.sqrt(day))])

  pen.area([...edge(1), ...edge(-1).reverse()], translucent(WARM.cyan, 0.17))
}

function drawRound(pen: Pen, round: Round, share: number) {
  const toY = scaleOf(round)
  const { past, future, guesses } = round
  const now = past[PAST - 1]
  const bottom = CHART.top + CHART.height
  const path = past.map((value, day): Point => [pastX(day), toY(value)])
  const truth = [now, ...future].slice(0, 1 + Math.ceil(share * AHEAD)).map((value, day): Point => [nextX(day), toY(value)])
  const [x, y] = truth[truth.length - 1]

  drawCone(pen, round, toY)
  pen.area([...path, [CHART.now, bottom], [0, bottom]], translucent(WARM.amber, 0.08))
  pen.poly(path, WARM.text, 1.6)
  pen.line([CHART.now, CHART.top], [CHART.now, bottom], 'rgba(255,255,255,.6)', 1, [3, 3])
  guesses.forEach((guess, i) => {
    pen.poly([now, ...guess].map((value, day): Point => [nextX(day), toY(value)]), COLORS[i], 1.5)
  })
  pen.poly(truth, translucent(WARM.amber, 0.3), 6)
  pen.poly(truth, WARM.amber, 2.2)
  pen.glow(x, y, 15, WARM.amber)
  pen.disc(x, y, 3, '#fff3d6')
}

export default defineSketch<ForecastRaceParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 5)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const lean = clamp(initial.lean ?? 0, 0, 1)
  let rounds = createRounds(random, lean)
  let shown = METHODS.map(() => 0)
  let time = 0

  /** 考過的平均差多少；黃色直線是「和今天一樣」，沒有比它短就等於沒用 */
  const drawBars = (misses: readonly number[], names: readonly string[]) => {
    const most = Math.max(...misses, 1) * 1.15
    const line = BARS.x + misses[0] / most * BARS.width

    misses.forEach((miss, i) => {
      const y = BARS.top + i * BARS.pitch

      if (names[i]) pen.text(names[i], 0, y + 9, { size: 8.8, color: COLORS[i] })
      pen.rect(BARS.x, y, BARS.width, BARS.height, '#17110c')
      pen.rect(BARS.x, y, clamp(shown[i] / most) * BARS.width, BARS.height, translucent(COLORS[i], 0.85))
      pen.rect(line - 1, y - 2, 2, BARS.height + 4, WARM.amber)
      pen.text(`${miss.toFixed(2)}%`, WIDTH, y + 9, { align: 'right', weight: 800 })
    })
  }

  return {
    design: READOUT,
    settle: 6,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed

      if (time >= EACH * ROUNDS) {
        time = 0
        rounds = createRounds(random, lean)
      }

      const at = Math.floor(time / EACH)
      const share = clamp(time % EACH / REVEAL)
      const graded = rounds.slice(0, Math.max(1, share === 1 ? at + 1 : at))
      const misses = METHODS.map((_, i) => graded.reduce((sum, round) => sum + round.misses[i], 0) / graded.length)

      shown = shown.map((value, i) => (still ? misses[i] : ease(value, misses[i], dt, FOLLOW)))
      drawRound(pen, rounds[at], share)
      drawBars(misses, labels.methods ?? [])
      if (labels.title) pen.text(labels.title, 0, 9, { color: WARM.dim })
      if (labels.miss) pen.text(fill(labels.miss, { count: graded.length }), 0, 152, { color: WARM.dim })
    },
  }
})
