import { createLayer } from '../core/layer'
import { clamp, ease, perFrame, TAU } from '../core/math'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createCloud, LEVELS, type CloudModel, type Pair } from './model'
import type { TailCloudParams } from './types'
import type { EffectFonts, Point } from '../core/types'

type Labels = NonNullable<TailCloudParams['labels']>

const CLOUD = { width: 152, height: 150, x: 76, y: 75, unit: 24 }
/** 最差的 5% 離中心幾個標準差 */
const EDGE = 1.645
const CHART = { x: 166, width: 168, height: 140, zero: 132, unit: 150 }
const BARS = { x: 95, y: 177, width: 206, pitch: 18, most: 28 }
const FOLLOW = perFrame(0.1)
const WHITE = '#fff'
const TICKS = [['50%', 0.5, 'left'], ['10%', 0.1, 'center'], ['1%', 0.01, 'right']] as const

/** 名次（0 到 1）換成離中心幾個標準差（多項式近似） */
function toDeviation(rank: number): number {
  const t = Math.sqrt(-2 * Math.log(Math.min(rank, 1 - rank) || 1e-4))
  const size = t - (2.515517 + 0.802853 * t + 0.010328 * t * t) /
    (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t ** 3)

  return rank < 0.5 ? -size : size
}

/** 左邊：900 個點疊成的光團，虛線橢圓是估計出來的形狀，紅框是兩邊一起崩跌 */
function createCloudView(pen: ReadoutPen, fonts: EffectFonts) {
  let flash = 0
  let crashes = 0
  const layer = createLayer(CLOUD.width, CLOUD.height)

  const paint = (pairs: readonly Pair[], brush: ReadoutPen) => {
    brush.rect(0, 0, CLOUD.width, CLOUD.height, '#0a1540')
    brush.ctx.globalCompositeOperation = 'lighter'
    pairs.forEach(([a, b], i) => {
      const x = CLOUD.x + toDeviation(a) * CLOUD.unit
      const y = CLOUD.y - toDeviation(b) * CLOUD.unit

      brush.glow(x, y, 18, '#1c4fd0', 0.13)
      if (i % 2 === 0) brush.disc(x, y, 0.9, 'rgba(170,220,255,.5)')
    })
  }

  const drawRings = (link: number, time: number) => {
    const { ctx } = pen

    for (const [i, size] of [1, 1.75, 2.45].entries()) {
      ctx.save()
      ctx.translate(CLOUD.x, CLOUD.y)
      ctx.rotate(-Math.PI / 4)
      ctx.setLineDash([4, 3])
      ctx.lineDashOffset = -time * 5 * (i % 2 ? 1 : -1)
      ctx.beginPath()
      ctx.ellipse(0, 0, CLOUD.unit * size * Math.sqrt(1 + link), CLOUD.unit * size * Math.sqrt(1 - link), 0, 0, TAU)
      ctx.strokeStyle = 'rgba(235,245,255,.85)'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.restore()
    }
  }

  return (model: CloudModel, ratio: number, dt: number, time: number, label?: string) => {
    const width = CLOUD.x - EDGE * CLOUD.unit
    const top = CLOUD.y + EDGE * CLOUD.unit

    if (model.crashes !== crashes) flash = 1
    crashes = model.crashes
    flash = Math.max(0, flash - dt * 0.8)
    const cloud = layer(model.steps, ratio, (ctx) => paint(model.pairs, createReadoutPen(ctx, fonts)))

    pen.ctx.drawImage(cloud, 0, 0, CLOUD.width, CLOUD.height)
    pen.clip([0, 0, CLOUD.width, CLOUD.height], () => drawRings(model.link, time))
    pen.rect(0, top, width, 35.5, `rgba(255,46,79,${0.22 + flash * 0.5})`)
    pen.box([0.5, top, width, 35], { stroke: TONE.red, radius: 0, lineWidth: 1.3 })
    if (flash) pen.glow(width * 0.6, 128, 26, TONE.red, flash)
    if (label) pen.text(label, 3, 146, { size: 8, color: TONE.red, weight: 800 })
  }
}

/** 右邊：一邊跌到最差的 q 時，另一邊也跌進去的機會；實線是厚尾巴，虛線是鐘形 */
function drawCurves(pen: ReadoutPen, { curves, counted, lambda }: CloudModel) {
  const toX = (level: number) => CHART.x + 164 * Math.log(0.5 / level) / Math.log(50)
  const toY = (chance: number) => CHART.zero - chance * CHART.unit
  const [tail, bell] = [curves.tail, curves.bell].map((curve) =>
    curve.map((chance, i): Point => [toX(LEVELS[i]), toY(chance)]))
  const last = LEVELS.length - 1

  pen.grid([CHART.x, 0, CHART.width, CHART.height], 4, 4)
  pen.area([...tail, ...[...bell].reverse()], 'rgba(200,30,55,.36)')
  pen.poly(bell, WHITE, 1.4, [3, 3])
  pen.poly(tail, 'rgba(91,140,255,.35)', 5)
  pen.poly(tail, TONE.blue, 2)
  pen.line([CHART.x, toY(lambda)], [CHART.x + CHART.width, toY(lambda)], 'rgba(255,255,255,.3)', 1, [2, 3])
  for (const [level, chance] of counted) pen.disc(toX(level), toY(chance), 2.6, WHITE)
  pen.text(`×${(curves.tail[last] / curves.bell[last]).toFixed(1)}`, 330, toY((curves.tail[last] + curves.bell[last]) / 2) + 3, {
    color: TONE.red, align: 'right', weight: 800,
  })
  for (const [text, level, align] of TICKS) pen.text(text, toX(level), 149, { size: 7.6, color: TONE.dim, align })
}

/** 下面三條長條：實際看到幾次一起崩跌，兩種算法各自說應該有幾次 */
function createBars(pen: ReadoutPen) {
  const colors = [['#ff97a5', TONE.red], [TONE.blue, TONE.blue], ['#f2f4fa', '#f2f4fa']] as const
  let shown: number[] | null = null

  return ({ counts }: CloudModel, { still, dt, names }: { still: boolean, dt: number, names?: readonly string[] }) => {
    const from = shown

    shown = from && !still ? counts.map((count, i) => ease(from[i], count, dt, FOLLOW)) : counts

    shown.forEach((count, i) => {
      const y = BARS.y + i * BARS.pitch
      const [bar, text] = colors[i]

      if (names) pen.text(names[i], 4, y + 9, { size: 8.8, color: text, weight: 600 })
      pen.rect(BARS.x, y, BARS.width, 13, '#141627')
      pen.rect(BARS.x, y, BARS.width * clamp(count / BARS.most), 13, bar)
      pen.text(String(Math.round(counts[i])), 330, y + 10, { size: 10, color: WHITE, align: 'right', weight: 600 })
    })
  }
}

function drawLabels(pen: ReadoutPen, { pair, curve, counts }: Labels, lambda: number) {
  pen.note(pair, 4, 11)
  pen.note(curve, CHART.x, 11)
  pen.note(`λ ${lambda.toFixed(2)}`, 334, 11, { color: TONE.yellow, align: 'right' })
  pen.note(counts, 4, 171)
}

export default defineSketch<TailCloudParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 11, link = 0.5, tail = 3 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createCloud(createRandom(seed), { link: clamp(link, -0.8, 0.9), tail: Math.round(clamp(tail, 2, 15)) })
  const drawCloud = createCloudView(pen, env.fonts)
  const drawBars = createBars(pen)

  return {
    design: READOUT,
    frame: ({ ratio, still }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      time += step
      advance(step)
      drawCloud(model, ratio, step, time, labels.crash)
      drawCurves(pen, model)
      drawBars(model, { still, dt: step, names: labels.bars })
      drawLabels(pen, labels, model.lambda)
    },
  }
})
