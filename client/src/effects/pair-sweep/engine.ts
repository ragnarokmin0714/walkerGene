import { createDeskPen, WARM } from '../core/desk'
import { clamp, mix, smooth } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { DAYS, FAST, PRACTICE, SLOW, sweep, type Trial } from './model'
import type { PairSweepParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 340] as const
const GRID = { left: 26, top: 24, width: 362, height: 168 }
const CELL = [GRID.width / SLOW.length, GRID.height / FAST.length] as const
const PLOT = { left: 0, right: 388, top: 248, bottom: 332 }
/** 填滿格子、找出冠軍、畫完它的成績，各在第幾秒結束 */
const [FILLED, FOUND, DRAWN, OVER] = [4.5, 5.6, 9, 13]

const times = (value: number): string => `×${value.toFixed(2)}`

export default defineSketch<PairSweepParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const random = createRandom(initial.seed ?? 9)
  const draw = () => sweep(random, initial.fee ?? 0.1)
  let { trials, best } = draw()
  let time = 0

  const cornerOf = ({ fast, slow }: Trial): Point =>
    [GRID.left + SLOW.indexOf(slow) * CELL[0], GRID.top + GRID.height - (FAST.indexOf(fast) + 1) * CELL[1]]

  const drawCells = () => {
    const most = trials[best].practice
    const least = Math.min(...trials.map(({ practice }) => practice))
    const count = Math.floor(clamp(time / FILLED) * trials.length)

    trials.slice(0, count).forEach((trial, i) => {
      const [x, y] = cornerOf(trial)
      const k = (trial.practice - least) / (most - least)
      // 剛填好的那幾格還是白的
      const fresh = clamp(1 - (count - i) / 22) * (count < trials.length ? 1 : 0)
      const channel = (low: number, high: number) => Math.round(mix(mix(low, high, k ** 1.3), 255, fresh))

      pen.rect(x + 0.6, y + 0.6, CELL[0] - 1.2, CELL[1] - 1.2, `rgb(${channel(52, 255)},${channel(24, 206)},${channel(10, 96)})`)
    })

    return count
  }

  /** 冠軍的成績：黃的是拿來挑它的那一段，之後才算數 */
  const drawWinner = (k: number, practice: string, later: string) => {
    const { equity, practice: before, later: after } = trials[best]
    const [low, high] = [Math.log(Math.min(...equity)), Math.log(Math.max(...equity))]
    const color = after >= 1 ? WARM.green : WARM.red
    const line = equity.slice(0, Math.max(2, Math.ceil(k * DAYS))).map((worth, day): Point =>
      [mix(PLOT.left, PLOT.right, day / (DAYS - 1)), mix(PLOT.bottom, PLOT.top, (Math.log(worth) - low) / (high - low || 1))])
    const split = mix(PLOT.left, PLOT.right, PRACTICE / DAYS)
    const [x, y] = line[line.length - 1]

    pen.rect(split, PLOT.top - 6, PLOT.right - split, PLOT.bottom - PLOT.top + 10, 'rgba(255,255,255,.045)')
    pen.line([split, PLOT.top - 6], [split, PLOT.bottom + 4], WARM.dim, 1, [3, 3])
    pen.poly(line.slice(0, PRACTICE), WARM.amber, 1.5)
    if (line.length > PRACTICE) pen.poly(line.slice(PRACTICE - 1), color, 1.8)
    pen.glow(x, y, 9, line.length > PRACTICE ? color : WARM.amber)
    pen.text(`${practice} ${times(before)}`, split - 6, PLOT.top - 12, { align: 'right', color: WARM.amber, size: 10.5 })
    if (k >= 1) pen.text(`${later} ${times(after)}`, PLOT.right, PLOT.top - 12, { align: 'right', color, size: 10.5 })
  }

  return {
    design: DESIGN,
    settle: DRAWN + 1,
    frame: (_, dt) => {
      const { speed = 1, labels: { tested = '', fast = '', slow = '', winner = '', practice = '', later = '' } = {} } = params()

      time += dt * speed
      if (time > OVER) {
        time = 0
        ;({ trials, best } = draw())
      }

      const count = drawCells()

      pen.box([GRID.left, GRID.top, GRID.width, GRID.height], { stroke: WARM.grid, radius: 0 })
      pen.text(fill(tested, { count }), DESIGN[0], 13, { align: 'right', color: WARM.amber, size: 10.5 })
      pen.text(`↑ ${fast}`, 0, 13, { color: WARM.dim })
      pen.text(`${slow} →`, DESIGN[0], GRID.top + GRID.height + 12, { align: 'right', color: WARM.dim })
      FAST.forEach((days, i) => {
        if (i % 4 === 0) pen.text(String(days), GRID.left - 5, GRID.top + GRID.height - (i + 0.2) * CELL[1], { align: 'right', size: 8.4, color: WARM.dim })
      })
      if (time < FILLED) return

      const k = smooth(clamp((time - FILLED) / (FOUND - FILLED)))
      const [x, y] = cornerOf(trials[best])
      const room = mix(60, 2.5, k)

      pen.box([x - room, y - room, CELL[0] + room * 2, CELL[1] + room * 2], { stroke: `rgba(255,255,255,${k})`, radius: 2, lineWidth: 2 })
      ctx.globalAlpha = k
      pen.text(fill(winner, { fast: trials[best].fast, slow: trials[best].slow }), GRID.left, GRID.top + GRID.height + 13, { size: 10.5, weight: 700 })
      ctx.globalAlpha = 1
      if (time > FOUND) drawWinner(clamp((time - FOUND) / (DRAWN - FOUND)), practice, later)
    },
  }
})
