import { createDayPen, DAY } from '../core/daylight'
import { signedPercent } from '../core/desk'
import { clamp, ease, mix } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createWalk, FAST, SIDE, SLOW, spreadOf, study, WINDOWS } from './model'
import { colorAt, createFloor, drawAxes, drawSurface, levelAt, onFloor, onSurface, type Ground } from './terrain'
import type { ReturnSurfaceParams } from './types'
import type { StageView } from '../core/stage'

const [HEIGHT, MIN_WIDTH, WIDEST] = [330, 388, 640]
/** 幾秒移到下一段；地形多快長成新的樣子 */
const [EVERY, FOLLOW] = [0.9, 0.2]
const PIN_COLORS = ['#6a3fc4', '#3d7038', '#12776b', '#2f5597']
const LETTERS = 'ABCD'
const [BINS, SPREAD_X, SCALE] = [28, 82, { x: 0, y: 26, width: 10, height: 66 }]

/** 畫面愈寬，地板就愈寬；底下留給刻度，上面留給標題 */
function groundFor({ width }: StageView): Ground {
  const across = Math.min(width - 16, WIDEST)
  const deep = clamp(across * 0.22, 84, 126)
  const y = HEIGHT - 32 - deep / 2
  const lift = 34
  // 夠寬的時候，山頂不會碰到兩邊的文字，可以長得更高
  const head = width > WIDEST ? 36 : 66

  return { x: width / 2, y, width: across, height: deep, lift, tall: y - deep / 2 - lift - head }
}

export default defineSketch<ReturnSurfaceParams>(({ ctx, env, initial, params }) => {
  const pen = createDayPen(ctx, env.fonts)
  const mono = env.fonts.mono
  const walk = createWalk(createRandom(initial.seed ?? 9))
  const drawFloor = createFloor(pen)
  const levels = new Float32Array(SIDE * SIDE)
  let current = study(walk, 0, initial.fee ?? 5)
  let time = 0
  let told = -1
  let pins = current.picks.map(({ fast, slow }) => ({ fast, slow }))
  let isFirst = true

  const levelOf = (net: number) => (net - current.low) / (current.high - current.low || 1)

  const advance = (dt: number, still: boolean) => {
    const { speed = 1, fee = 5, onWindow } = params()

    time += dt * speed

    const window = Math.floor(time / EVERY) % WINDOWS

    if (window !== told) {
      told = window
      current = study(walk, window, fee)
      onWindow?.(current, walk)
    }

    const follow = (from: number, to: number) => still || isFirst ? to : ease(from, to, dt, FOLLOW)

    for (let i = 0; i < levels.length; i++) levels[i] = follow(levels[i], levelOf(current.grid[i]))
    pins = pins.map((pin, i) => ({ fast: follow(pin.fast, current.picks[i].fast), slow: follow(pin.slow, current.picks[i].slow) }))
    isFirst = false
  }

  /** 經過第一名的兩條白線：只動其中一個數字，成績會怎麼變 */
  const drawCuts = (ground: Ground) => {
    const [{ fast, slow }] = pins
    const count = Array.from({ length: SIDE }, (_, i) => i)
    const lines = [
      count.map((i) => onSurface(ground, i, slow, levelAt(levels, i, slow))),
      count.map((i) => onSurface(ground, fast, i, levelAt(levels, fast, i))),
    ]

    pen.line(onFloor(ground, 0, slow), onFloor(ground, SIDE - 1, slow), DAY.card, 1.4, [4, 3])
    pen.line(onFloor(ground, fast, 0), onFloor(ground, fast, SIDE - 1), DAY.card, 1.4, [4, 3])

    return () => lines.forEach((line) => {
      pen.poly(line, 'rgba(255,255,255,.92)', 1.5)
      line.filter((_, i) => i % 4 === 2).forEach(([x, y]) => pen.disc(x, y, 1.6, PIN_COLORS[0]))
    })
  }

  const drawPins = (ground: Ground) => [...pins.entries()].reverse().forEach(([i, { fast, slow }]) => {
    const [x, y] = onSurface(ground, fast, slow, levelAt(levels, fast, slow))
    const [, floor] = onFloor(ground, fast, slow)
    const color = PIN_COLORS[i]
    // 牌子往外側放，才不會擋住山頂
    const side = x < ground.x ? -1 : 1

    pen.line([x, y], [x, floor], color, 1.1, [3, 2.5])
    ctx.beginPath()
    ctx.ellipse(x, floor, 6, 3.4, 0, 0, 7)
    ctx.fillStyle = DAY.card
    ctx.fill()
    ctx.strokeStyle = color
    ctx.lineWidth = 1.3
    ctx.stroke()
    pen.disc(x, floor, 1.6, color)
    pen.line([x, y], [x + side * 13, y - 15], color, 1.2)
    pen.disc(x, y, 4, DAY.card)
    pen.disc(x, y, 2.7, color)
    pen.disc(x + side * 15, y - 17, 8.6, DAY.card)
    pen.disc(x + side * 15, y - 17, 7.6, color)
    pen.text(LETTERS[i], x + side * 15, y - 13.6, { size: 9.5, weight: 700, color: DAY.card, align: 'center' })
  })

  const drawScale = (title: string, spread: string) => {
    const { x, y, width, height } = SCALE
    const counts = spreadOf(current, BINS)
    const most = Math.max(...counts)

    pen.text(title, 0, 14, { weight: 700, size: 10.5 })
    for (let i = 0; i < height; i++) pen.rect(x, y + i, width, 1.5, colorAt(1 - i / height))
    for (const k of [0, 0.5, 1]) {
      pen.line([x + width, y + k * height], [x + width + 4, y + k * height], DAY.dim)
      pen.text(signedPercent(mix(current.high, current.low, k) * 100, 1), x + width + 8, y + k * height + 3.5, { size: 9, font: mono })
    }
    pen.text(spread, SPREAD_X, 14, { size: 9.5, color: DAY.dim })
    counts.forEach((count, i) => pen.rect(SPREAD_X + i * 2.8, y + 26 - 24 * count / most, 2.1, 24 * count / most, colorAt(i / (BINS - 1))))
  }

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, HEIGHT * width / height) : width,
    settle: 3,
    frame: (view, dt) => {
      const { labels: { fast = '', slow = '', scale, spread = '', best, window = '' } = {} } = params()
      const ground = groundFor(view)

      advance(dt, view.still)
      ctx.translate(0, (view.height - HEIGHT) / 2)
      drawFloor(ground, levels)

      const drawLines = drawCuts(ground)

      drawSurface(pen, ground, levels)
      drawLines()
      drawAxes(pen, ground, levels, [fast, slow], mono)
      drawPins(ground)
      if (scale) drawScale(scale, spread)
      if (!best) return

      const [{ fast: quick, slow: calm, net }] = current.picks

      pen.text(best, view.width, 14, { align: 'right', color: DAY.dim })
      pen.text(signedPercent(net * 100, 2), view.width, 36, { align: 'right', size: 20, weight: 800 })
      pen.text(`A ${FAST[quick]} / ${SLOW[calm]}`, view.width, 51, { align: 'right', font: mono, color: PIN_COLORS[0] })
      pen.text(fill(window, { window: current.window + 1, total: WINDOWS }), view.width, 65, { align: 'right', font: mono, size: 9, color: DAY.dim })
    },
  }
})
