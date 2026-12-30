import { createDeskPen, turnOf, WARM } from '../core/desk'
import { clamp, ease, mix } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createOutlook, FUTURE, PAST, PATHS, placeOf, TURNS, type Turn } from './model'
import type { NewsBendParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 340] as const
const PLOT = { left: 0, right: 344, top: 48, bottom: 334 }
/** 「現在」在哪裡 */
const NOW = 150
/** 上下各看得到多遠 */
const REACH = 62
const ORDER = ['calm', 'good', 'calm', 'bad'] as const
/** 一則消息停幾秒；一秒打幾個字 */
const [HOLD, PACE] = [5, 14]
/** 由最高到最低的顏色 */
const FAN = [WARM.green, '#c8e27a', WARM.amber, WARM.orange, WARM.red] as const

const toY = (value: number) => mix(PLOT.bottom, PLOT.top, (value - 100 + REACH) / (REACH * 2))

export default defineSketch<NewsBendParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const { past, paths } = createOutlook(createRandom(initial.seed ?? 9))
  /** 現在的樣子，慢慢追上這一則消息該有的樣子 */
  const turn: Turn = { ...TURNS.calm }
  let time = 0

  const line = (path: readonly number[], spread: number): Point[] => [
    [NOW, toY(100)],
    ...path.map((_, step): Point => [mix(NOW, PLOT.right, (step + 1) / FUTURE), toY(placeOf(path, step, turn, spread))]),
  ]

  const drawPast = (now: string) => {
    const points = past.map((value, i): Point => [mix(PLOT.left, NOW, i / (PAST - 1)), toY(value)])
    const ground = ctx.createLinearGradient(0, toY(110), 0, PLOT.bottom)

    ground.addColorStop(0, translucent(WARM.orange, 0.3))
    ground.addColorStop(1, translucent(WARM.orange, 0))
    pen.area([...points, [NOW, PLOT.bottom], [PLOT.left, PLOT.bottom]], ground)
    pen.poly(points, WARM.text, 1.8)
    pen.line([NOW, PLOT.top], [NOW, PLOT.bottom], WARM.dim, 1, [3, 3])
    pen.text(now, NOW, PLOT.top - 5, { align: 'center', color: WARM.dim })
  }

  const drawFan = (spread: number, guess: string) => {
    ctx.globalCompositeOperation = 'lighter'
    paths.forEach((path, i) => pen.poly(line(path, spread), translucent(FAN[Math.floor(i / PATHS * FAN.length)], 0.34), 1))
    ctx.globalCompositeOperation = 'source-over'

    // 最可能的走法：每一步取正中間的那一條
    const middle = Array.from({ length: FUTURE }, (_, step) => paths.map((path) => path[step]).sort((a, b) => a - b)[PATHS / 2])
    const best = line(middle, spread)
    const [x, y] = best[best.length - 1]
    const value = placeOf(middle, FUTURE - 1, turn, spread)

    pen.poly(best, '#0d0805', 5)
    pen.poly(best, '#fff', 2.2)
    pen.glow(x, y, 15, WARM.amber)
    pen.disc(x, y, 3, '#fff')
    pen.text(value.toFixed(0), x + 8, y + 4, { size: 13, weight: 800 })
    pen.text(fill(guess, { value: value.toFixed(0) }), DESIGN[0], PLOT.top - 5, { align: 'right', color: WARM.amber })
  }

  /** 上面那一欄：消息一個字一個字打出來 */
  const drawNote = (label: string, message: string, color: string) => {
    const typed = Array.from(message).slice(0, Math.floor(time % HOLD * PACE)).join('')

    pen.box([0.5, 4.5, DESIGN[0] - 1, 25], { stroke: translucent(color, 0.8), fill: translucent(color, 0.1), radius: 4 })
    pen.text(label, 10, 21, { size: 10.5, color, weight: 800 })
    ctx.font = `600 11px ${env.fonts.mono}`

    const from = 24 + ctx.measureText(label).width

    pen.text(typed, from, 21, { size: 11 })
    if (time * 2 % 2 < 1.2) pen.rect(from + 2 + ctx.measureText(typed).width, 11, 6, 13, WARM.amber)
  }

  return {
    design: DESIGN,
    // 停在第二則消息，扇子已經轉彎
    settle: HOLD * 1.8,
    frame: ({ still }, dt) => {
      const { speed = 1, spread = 1, labels = {} } = params()

      time += dt * speed

      const kind = ORDER[turnOf(time, HOLD, ORDER.length)]
      // 打完字，預測才開始轉
      const isRead = time % HOLD > clamp((labels[kind] ?? '').length / PACE, 0, HOLD / 2)

      if (isRead || still) {
        turn.push = still ? TURNS[kind].push : ease(turn.push, TURNS[kind].push, dt * speed, 0.45)
        turn.width = still ? TURNS[kind].width : ease(turn.width, TURNS[kind].width, dt * speed, 0.45)
      }
      for (let i = 1; i < 6; i++) {
        const y = mix(PLOT.top, PLOT.bottom, i / 6)

        pen.line([PLOT.left, y], [PLOT.right, y], WARM.grid)
      }
      drawPast(labels.now ?? '')
      drawFan(spread, labels.guess ?? '')
      drawNote(labels.note ?? '', labels[kind] ?? '', { calm: WARM.dim, good: WARM.green, bad: WARM.red }[kind])
    },
  }
})
