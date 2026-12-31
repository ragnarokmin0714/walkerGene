import { createDayPen, DAY } from '../core/daylight'
import { clamp, ease, mix } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { ask, BINS, grade, KEPT, type Guess, type Report } from './model'
import type { TrustCurveParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 276] as const
const PLOT = { left: 26, right: 222, top: 16, bottom: 208 }
const COUNTS = { top: 222, bottom: 258 }
const SIDE = { left: 244, right: 386 }
/** 一秒考幾題；邊邊的短線記最近幾題 */
const [PACE, RECENT] = [150, 70]
const START = 260

export default defineSketch<TrustCurveParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const mono = env.fonts.mono
  const random = createRandom(initial.seed ?? 9)
  const lean = () => params().lean ?? 0
  let guesses: Guess[] = Array.from({ length: START }, () => ask(random, lean()))
  let report: Report = grade(guesses)
  let shown = report.bins.map(({ said, came }) => ({ said, came }))
  let due = 0
  let asked = START

  const toX = (share: number) => mix(PLOT.left, PLOT.right, share)
  const toY = (share: number) => mix(PLOT.bottom, PLOT.top, share)

  const advance = (dt: number) => {
    due += dt * PACE * (params().speed ?? 1)

    const count = Math.floor(due)

    if (!count) return

    due -= count
    asked += count
    guesses = [...guesses, ...Array.from({ length: count }, () => ask(random, lean()))].slice(-KEPT)
    report = grade(guesses)
  }

  const drawGrid = () => {
    // 說幾成就來幾成的話，點都會在這條帶子裡
    const near = 0.07

    pen.area([[toX(0), toY(0)], [toX(0), toY(near)], [toX(1 - near), toY(1)], [toX(1), toY(1)], [toX(1), toY(1 - near)], [toX(near), toY(0)]], translucent(DAY.violet, 0.1))
    for (const share of [0, 0.5, 1]) {
      pen.line([toX(share), PLOT.top], [toX(share), PLOT.bottom], DAY.line)
      pen.line([PLOT.left, toY(share)], [PLOT.right, toY(share)], DAY.line)
      pen.text(share === 0.5 ? '.5' : String(share), PLOT.left - 6, toY(share) + 3.5, { align: 'right', color: DAY.dim, font: mono })
    }
    pen.line([toX(0), toY(0)], [toX(1), toY(1)], DAY.faint, 1, [3, 3])
  }

  /** 上緣是發生了的，下緣是沒發生的；一條短線是一題 */
  const drawRecent = () => guesses.slice(-RECENT).forEach(({ said, came }, i) => {
    const [x, y] = [toX(said), came ? PLOT.top - 9 : PLOT.bottom + 2]

    pen.line([x, y], [x, y + 7], translucent(came ? DAY.green : DAY.red, mix(0.15, 1, i / RECENT)), 1)
  })

  const drawCurve = (still: boolean, dt: number) => {
    const most = Math.max(...report.bins.map(({ count }) => count))

    shown = shown.map(({ said, came }, i) => {
      const { said: nextSaid, came: nextCame } = report.bins[i]

      return still ? { said: nextSaid, came: nextCame } : { said: ease(said, nextSaid, dt, 0.25), came: ease(came, nextCame, dt, 0.25) }
    })
    pen.poly(shown.map(({ said, came }): Point => [toX(said), toY(came)]), DAY.violet, 1.6, [4, 3])
    shown.forEach(({ said, came }, i) => {
      const { count } = report.bins[i]
      const [x, y] = [toX(said), toY(came)]
      // 題目愈少愈說不準，誤差的短線就愈長
      const doubt = 1.96 * Math.sqrt(Math.max(0.01, came * (1 - came)) / Math.max(1, count)) * (PLOT.bottom - PLOT.top)
      const width = (PLOT.right - PLOT.left) / BINS

      pen.line([x, Math.max(PLOT.top, y - doubt)], [x, Math.min(PLOT.bottom, y + doubt)], DAY.violet, 1)
      pen.disc(x, y, mix(3, 6.5, Math.sqrt(count / most)), DAY.violet)
      pen.ring(x, y, mix(3, 6.5, Math.sqrt(count / most)), DAY.card, 1.2)
      pen.rect(PLOT.left + i * width + 2, mix(COUNTS.bottom, COUNTS.top, count / most), width - 4, (COUNTS.bottom - COUNTS.top) * count / most, DAY.violet)
    })
  }

  const drawScore = ({ score = '', parts = ['', '', ''], gap = '', count = '' }: NonNullable<TrustCurveParams['labels']>) => {
    const colors = [DAY.red, DAY.green, DAY.blue]

    pen.text(score, SIDE.left, 24, { color: DAY.dim })
    pen.text(report.score.toFixed(3), SIDE.left, 58, { size: 32, weight: 800, font: mono })
    parts.forEach((name, i) => {
      const y = 88 + i * 34

      pen.text(name, SIDE.left, y, { color: DAY.dim })
      pen.text(report.parts[i].toFixed(4), SIDE.right, y, { align: 'right', font: mono })
      pen.box([SIDE.left, y + 6, SIDE.right - SIDE.left, 6], { fill: DAY.line, radius: 3 })
      pen.box([SIDE.left, y + 6, Math.max(6, (SIDE.right - SIDE.left) * clamp(report.parts[i] / 0.25)), 6], { fill: colors[i], radius: 3 })
    })
    pen.text(fill(gap, { value: `${(report.gap * 100).toFixed(1)}%` }), SIDE.left, 208, { weight: 700, color: report.gap < 0.04 ? DAY.green : DAY.red })
    pen.text(fill(count, { count: asked.toLocaleString('en-US') }), SIDE.left, 226, { color: DAY.dim })
  }

  return {
    design: DESIGN,
    settle: 3,
    frame: ({ still }, dt) => {
      const { labels = {} } = params()

      advance(dt)
      drawGrid()
      drawRecent()
      drawCurve(still, dt)
      drawScore(labels)
      pen.text(labels.came ?? '', PLOT.left + 5, PLOT.top + 12, { color: DAY.dim })
      pen.text(labels.said ?? '', PLOT.right, DESIGN[1] - 5, { align: 'right', color: DAY.dim })
    },
  }
})
