import { ease, mix, wave } from '../core/math'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { EchoLinesParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const MARGIN = { top: 38, bottom: 12 }
const POINTS = 14
const INTERVAL = 0.16
/** 每取樣幾次留下一層回聲，每層往上移多少 */
const ECHO = { every: 3, lift: 7 }
const MAX_ECHOES = 8

export default defineSketch<EchoLinesParams>(({ ctx, env, params }) => {
  const pen = createTerminalPen(ctx, env.fonts)
  const line: number[] = []
  const echoes: number[][] = []
  let time = 0
  let wait = 0
  let taken = 0
  let [low, high] = [-1, 1]

  const advance = (dt: number) => {
    const { speed = 1, sample = (at: number) => wave(at * 1.1, 4) } = params()

    time += dt * speed
    wait -= dt * speed
    if (wait > 0) return

    wait += INTERVAL
    line.push(sample(time))
    if (line.length > POINTS) line.shift()
    if (++taken % ECHO.every) return

    echoes.unshift(line.slice())
    echoes.length = Math.min(echoes.length, MAX_ECHOES)
  }

  const draw = ({ width, height }: StageView, dt: number) => {
    const { color = INK.blue, echoes: shown = 5, inset = 3 } = params()
    const visible = echoes.slice(0, shown)
    const values = [line, ...visible].flat()

    if (line.length < 3) return

    low = ease(low, Math.min(...values), dt, 0.5)
    high = ease(high, Math.max(...values), dt, 0.5)

    const place = (points: readonly number[], lift: number) => points.map((value, i): Point => [
      mix(inset, width - inset, i / (points.length - 1)),
      mix(height - MARGIN.bottom, MARGIN.top, (value - low) / (high - low || 1)) - lift,
    ])

    visible.forEach((points, i) => {
      ctx.beginPath()
      pen.curve(place(points, (i + 1) * ECHO.lift))
      ctx.strokeStyle = `rgba(150,160,180,${Math.max(0.04, 0.34 - i * 0.06)})`
      ctx.lineWidth = 1.2
      ctx.stroke()
    })

    const points = place(line, 0)

    ctx.beginPath()
    pen.curve(points)
    ctx.strokeStyle = color
    ctx.lineWidth = 2.4
    ctx.shadowColor = color
    ctx.shadowBlur = 7
    ctx.stroke()
    ctx.shadowBlur = 0
    pen.disc(points[points.length - 1][0], points[points.length - 1][1], 4, '#fff')
  }

  return {
    designWidth: chartWidth(300),
    // 停用動態時先推進久一點，回聲才疊得滿
    settle: 4,
    frame: (view, dt) => {
      advance(dt)
      draw(view, dt)
    },
  }
})
