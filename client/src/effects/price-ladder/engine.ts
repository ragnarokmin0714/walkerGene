import { clamp, ease, mix, wave } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { PriceLadderParams, Rung } from './types'
import type { StageView } from '../core/stage'

const DESIGN_WIDTH = 420
/** 每百分之一佔幾個像素、市場價格上下各畫幾格 */
const PITCH = 4.3
const LEVELS = 10
/** 兩座梯子的間隔、外側留給刻度的寬度；上下留白 */
const LAYOUT = { gap: 24, side: 18, top: 34, bottom: 64 }
const EDGE_POINTS = 80
const SAMPLE_SECONDS = 0.12
/** 市場價格比對方的估價多這麼多 */
const SPREAD = 0.01

/** 一邊的估價起伏，市場價格慢半拍跟上；兩座梯子的價格加起來是 1 */
function createMarket({ seed = 9, names = ['▲', '▼'] }: PriceLadderParams) {
  const random = createRandom(seed)
  const phase = random.range(0, 40)
  const rungs = ([INK.green, INK.red] as const).map((color, i) => ({
    name: names[i],
    color,
    own: 0.5,
    ask: 0.5,
    depth: Array.from({ length: LEVELS }, () => random.next()),
    edge: [] as number[],
  }))
  let time = 0
  let quote = 0.5
  let wait = 0

  const step = (dt: number, lag: number) => {
    time += dt
    const own = clamp(0.5 + 0.38 * wave(time * 0.35 + phase, 1), 0.08, 0.92)

    quote = ease(quote, own, dt, lag)
    rungs[0].own = own
    rungs[0].ask = quote + SPREAD
    rungs[1].own = 1 - own
    rungs[1].ask = 1 - quote + SPREAD
    if ((wait -= dt) > 0) return

    wait += SAMPLE_SECONDS

    for (const rung of rungs) {
      rung.edge.push((rung.own - rung.ask) * 100)
      if (rung.edge.length > EDGE_POINTS) rung.edge.shift()
      rung.depth[random.index(LEVELS)] = random.next()
    }
  }

  for (let i = 0; i < EDGE_POINTS; i++) step(SAMPLE_SECONDS, 1.2)

  return { rungs, step }
}

export default defineSketch<PriceLadderParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const market = createMarket(initial)
  const centers: number[] = []
  const pen = createTerminalPen(ctx, env.fonts)

  /** 刻度、上下兩側的數量，以及估價和市場價格之間亮起來的那一段 */
  const drawLadder = (
    { own, ask, depth }: Rung,
    { x, width, top, bottom, center }: { x: number, width: number, top: number, bottom: number, center: number },
  ) => {
    const middle = mix(top, bottom, 0.52)
    const toY = (value: number) => middle - (value - center) * 100 * PITCH

    ctx.save()
    ctx.beginPath()
    ctx.rect(x - LAYOUT.side, top, width + LAYOUT.side * 2, bottom - top)
    ctx.clip()
    ctx.fillStyle = 'rgba(30,36,48,.55)'
    ctx.fillRect(x, top, width, bottom - top)

    for (let cents = 0; cents <= 100; cents += 5) {
      const y = toY(cents / 100)

      if (y < top || y > bottom) continue

      pen.text(String(cents), x - 2, y + 3, { size: 8.5, color: INK.faint, align: 'right' })
      pen.line([x, y], [x + 4, y], INK.faint)
      if (cents % 20 === 0) pen.line([x + 3, y], [x + 16, y], 'rgba(226,207,82,.8)', 1.6)
    }

    depth.forEach((size, i) => {
      const step = i + 1
      const alpha = 0.62 - step * 0.045
      const length = width * (0.2 + 0.55 * size) * (1 - step * 0.05)

      ctx.fillStyle = `rgba(214,43,64,${alpha})`
      ctx.fillRect(x + width - length, toY(center + step / 100) - PITCH / 2, length, PITCH - 0.8)
      ctx.fillStyle = `rgba(65,197,121,${alpha})`
      ctx.fillRect(x + width - length * 0.9, toY(center - step / 100) - PITCH / 2, length * 0.9, PITCH - 0.8)
    })

    if (own > ask) {
      const y = Math.max(toY(own), top)

      ctx.fillStyle = `rgba(72,214,128,${0.52 + 0.2 * Math.sin(time * 6)})`
      ctx.fillRect(x, y, width, toY(center) - y)
    }

    pen.line([x, toY(center)], [x + width, toY(center)], '#f0d678', 2)

    const tag = clamp(toY(own), top + 7, bottom - 7)

    pen.line([x, tag], [x + width, tag], '#e9fbff', 2)
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(x - 6, tag)
    ctx.lineTo(x + 5, tag - 5)
    ctx.lineTo(x + 5, tag + 5)
    ctx.fill()
    pen.text(
      [params().tag, Math.round(own * 100)].filter((part) => part !== undefined).join(' '),
      x + width / 2 + 4,
      tag + (tag < top + 26 ? 14 : -5),
      { size: 10.5, color: INK.text, align: 'center', weight: 800 },
    )
    ctx.restore()
  }

  const draw = (view: StageView, rungs: readonly Rung[], dt: number) => {
    const width = (view.width - LAYOUT.side * 2 - LAYOUT.gap) / 2

    rungs.forEach((rung, i) => {
      const x = LAYOUT.side + i * (width + LAYOUT.gap)
      const base = view.height - 28

      centers[i] = view.still ? rung.ask : ease(centers[i] ?? 0.5, rung.ask, dt, 0.25)
      drawLadder(rung, { x, width, top: LAYOUT.top, bottom: view.height - LAYOUT.bottom, center: centers[i] })
      pen.text(rung.name, x + width / 2, view.height - 50, { color: rung.color, align: 'center', weight: 800 })
      pen.line([x, base], [x + width, base], INK.line)
      pen.poly(rung.edge.map((edge, j) => [
        mix(x, x + width, j / (EDGE_POINTS - 1)), clamp(base - edge * 1.1, base - 16, base + 16),
      ]), rung.color, 1.6)
    })
  }

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      const { speed = 1, lag = 1.2, rungs } = params()

      time += dt
      if (!rungs) market.step(dt * speed, lag)
      draw(view, rungs ?? market.rungs, dt)
    },
  }
})
