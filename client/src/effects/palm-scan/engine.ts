import { clamp, mix, smooth, TAU } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { createMatch } from './match'
import { drawPlate } from './plate'
import { createPrint, PALM, TIPS } from './print'
import { drawAreaRing, drawTarget } from './rings'
import type { PalmScanParams } from './types'
import type { Point } from '../core/types'

/** 每一段從第幾秒開始；和 2018 年的版本相同，多了連特徵點的一段 */
const CUE = { sweep: 0.2, tips: 1.2, tipGap: 0.5, area: 3.4, match: 4.4, plate: 7, end: 8.5 }
const SWEEP = 1.1
const MATCH = 2.2
/** 重來之前多久淡出 */
const FADE = 0.5
const TARGET_RADIUS = 102
const AREA: Point = [356, 366]
const AREA_RADIUS = 336
/** 百分比寫在大環的右邊 */
const READOUT: Point = [AREA[0] + AREA_RADIUS + 84, AREA[1] - 6]
const [LIME, MINT] = ['#d6f04a', '#9ff0bb']

/** 快速接近，稍微超過再回來 */
const lockOn = (k: number): number => 1 - Math.cos(k * 8) * Math.exp(-k * 6) * (1 - k)

export default defineSketch<PalmScanParams>(({ ctx, env, initial, params }) => {
  const seed = initial.seed ?? 7
  const print = createPrint(seed)
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 20, color: MINT, glow: [[0.35, 'aa'], [0.65, '33']],
  })
  const drawMatch = createMatch(pen, seed, initial.points ?? 26, LIME)
  let time = 0

  const since = (cue: number, length: number) => clamp((time - cue) / length)

  const drawPrint = () => {
    const y = since(CUE.sweep, SWEEP) * PALM.height
    const { canvas } = print

    if (!y) return

    print.revealTo(y)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height * y / PALM.height, 0, 0, PALM.width, y)
    if (y >= PALM.height) return

    const beam = ctx.createLinearGradient(-60, 0, PALM.width + 60, 0)

    beam.addColorStop(0, `${MINT}00`)
    beam.addColorStop(0.5, MINT)
    beam.addColorStop(1, `${MINT}00`)
    pen.line([-60, y], [PALM.width + 60, y], beam, 4)
    ctx.globalAlpha = 0.16
    ctx.fillStyle = beam
    ctx.fillRect(-60, y - 90, PALM.width + 120, 90)
    ctx.globalAlpha = 1
  }

  const drawTips = () => TIPS.forEach(([x, y], i) => {
    const at = CUE.tips + i * CUE.tipGap
    const k = since(at, 0.7)
    const flash = since(at + 0.35, 0.5)
    const radius = mix(2.6, 1, lockOn(k)) * TARGET_RADIUS

    if (!k) return

    ctx.save()
    ctx.translate(x, y)
    if (flash > 0 && flash < 1) {
      ctx.globalAlpha = 1 - flash
      pen.ring(0, 0, TARGET_RADIUS * (1 + flash * 0.7), LIME, 3)
    }

    // 先把底下的紋路壓暗，環才看得清楚
    ctx.globalAlpha = k * 0.42
    pen.disc(0, 0, radius, '#04120b')
    ctx.globalAlpha = smooth(clamp(k * 2)) * 0.92
    ctx.scale(radius, radius)
    drawTarget(ctx, time, (1 - k) ** 2 * 5)
    ctx.restore()
  })

  const drawArea = () => {
    const k = smooth(since(CUE.area, 1))

    ctx.save()
    ctx.translate(...AREA)
    ctx.globalAlpha = 0.75
    if (k) drawAreaRing(ctx, AREA_RADIUS, k, k * TAU * 0.75 + (time - CUE.area) * 0.06)
    ctx.restore()
  }

  return {
    settle: CUE.plate - 0.3,
    frame: (view, dt) => {
      const { speed = 1, loop, title, subtitle = '', font = env.fonts.display } = params()
      const { width, height } = view
      const scale = Math.min(height * 0.66 / PALM.height, width * 0.6 / PALM.width)

      time += dt * speed
      if (time > CUE.end + FADE) time = loop ? 0 : CUE.end + FADE

      ctx.save()
      ctx.translate((width - PALM.width * scale) / 2, (height - PALM.height * scale) / 2)
      ctx.scale(scale, scale)
      drawPrint()
      drawArea()
      drawTips()
      drawMatch(since(CUE.match, MATCH), READOUT)
      ctx.restore()
      if (title) drawPlate(pen, view, { title, subtitle, font }, (delay, length) => since(CUE.plate + delay, length))
      if (!loop || time < CUE.end) return

      // 整張一起變淡，再從頭開始
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0, 0, 0, ${since(CUE.end, FADE)})`
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
    },
  }
})
