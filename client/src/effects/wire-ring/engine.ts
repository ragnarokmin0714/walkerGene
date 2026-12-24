import { clamp, TAU } from '../core/math'
import { defineSketch } from '../core/sketch'
import type { Wire, WireRingParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const ORANGE = '#f0a040'
const QUIET = '#5b7391'
/** 外圍兩圈細刻度：半徑、透明度、旋轉速度 */
const OUTER_RINGS = [[232, 0.3, 0.03], [300, 0.16, -0.02]] as const
const RIM = 179
const RIM_TICKS = 120
const WIRE_STEPS = 28
/** 自動排線時的形狀：起點在橢圓上，終點貼近刻度環 */
const LAYOUT = { x: 330, y: 292, end: 194 }
/** 設計稿至少要這麼大，最外圈和插座才放得下 */
const MIN_SIZE = { width: 700, height: 640 }

/** 把線平均排在四周，上下兩端的線直著出發，其餘橫著出發 */
function arrange(count: number, accent: string): Wire[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + 0.5) / count * TAU - TAU / 4
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const isSide = Math.abs(x) > 0.55

    return {
      start: [x * LAYOUT.x, y * LAYOUT.y],
      end: [x * LAYOUT.end, y * LAYOUT.end],
      leave: isSide ? [-Math.sign(x), 0] : [0, -Math.sign(y)],
      color: i % 3 ? QUIET : accent,
      alpha: i % 3 ? 0.6 : 1,
      flow: i % 3 ? 'turns' : 'always',
    }
  })
}

/** 三次貝茲曲線上的一點：從起點直直離開，再正對圓心接上 */
function pointOn({ start: [x0, y0], end: [x1, y1], leave: [h, v] }: Wire, k: number): Point {
  const a = 1 - k
  const angle = Math.atan2(y1, x1)
  const control = [x0 + h * (Math.abs(x1 - x0) * 0.5 + 26), y0 + v * Math.abs(y1 - y0) * 0.45]
  const arrival = [x1 + Math.cos(angle) * 46, y1 + Math.sin(angle) * 46]

  return [
    a ** 3 * x0 + 3 * a * a * k * control[0] + 3 * a * k * k * arrival[0] + k ** 3 * x1,
    a ** 3 * y0 + 3 * a * a * k * control[1] + 3 * a * k * k * arrival[1] + k ** 3 * y1,
  ]
}

export default defineSketch<WireRingParams>(({ ctx, params }) => {
  let time = 0

  const spoke = (angle: number, from: number, to: number) => {
    ctx.beginPath()
    ctx.moveTo(from * Math.cos(angle), from * Math.sin(angle))
    ctx.lineTo(to * Math.cos(angle), to * Math.sin(angle))
    ctx.stroke()
  }

  const drawRings = ({ accent = ORANGE, pointer = 90 }: WireRingParams) => {
    ctx.strokeStyle = '#4a545c'
    ctx.lineWidth = 1

    for (const [radius, alpha, spin] of OUTER_RINGS) {
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, TAU)
      ctx.stroke()
      for (let i = 0; i < 48; i++) spoke(i / 48 * TAU + time * spin, radius, radius + 7)
    }

    ctx.lineWidth = 1.4
    for (let i = 0; i < RIM_TICKS; i++) {
      const away = Math.abs((i / RIM_TICKS * 360 - pointer + 540) % 360 - 180)
      const heat = clamp(1 - away / 34)
      const swing = heat * 5 * (0.6 + 0.4 * Math.sin(time * 6 + i))

      ctx.globalAlpha = 0.35 + heat * 0.65
      ctx.strokeStyle = heat > 0.05 ? accent : '#59626a'
      spoke(i / RIM_TICKS * TAU - TAU / 4, RIM, RIM + 2 + (i % 10 ? 5 : 9) + swing)
    }

    ctx.globalAlpha = 1
  }

  const drawWire = (wire: Wire, index: number) => {
    const { color, alpha, dash = [], flow } = wire
    const isFlowing = flow === 'always' || flow === 'turns' && (Math.floor(time * 0.4) + index) % 6 === 0

    ctx.beginPath()
    for (let i = 0; i <= WIRE_STEPS; i++) ctx.lineTo(...pointOn(wire, i / WIRE_STEPS))
    ctx.strokeStyle = color
    ctx.globalAlpha = alpha
    ctx.lineWidth = 1.5
    ctx.setLineDash(dash as number[])
    ctx.stroke()
    ctx.setLineDash([])

    ctx.globalAlpha = Math.min(1, alpha + 0.25)
    ctx.fillStyle = '#a9b0b8'
    for (const end of [0, 1]) {
      ctx.beginPath()
      ctx.arc(...pointOn(wire, end), 3.4, 0, TAU)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    if (!isFlowing) return

    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = 9
    for (let i = 0; i < 2; i++) {
      ctx.beginPath()
      ctx.arc(...pointOn(wire, (time * 0.55 + i * 0.5) % 1), 3, 0, TAU)
      ctx.fill()
    }

    ctx.shadowBlur = 0
  }

  const draw = ({ width, height }: StageView) => {
    const { wires = 9, accent = ORANGE, offset = [0, 0] } = params()
    const list = typeof wires === 'number' ? arrange(wires, accent) : wires

    ctx.save()
    ctx.translate(width / 2 + offset[0], height / 2 + offset[1])
    ctx.lineCap = 'round'
    drawRings(params())
    list.forEach(drawWire)
    ctx.restore()
  }

  return {
    designWidth: (width, height) => params().designWidth ??
      Math.max(width, MIN_SIZE.width, height ? MIN_SIZE.height * width / height : 0),
    frame: (view, dt) => {
      time += dt * (params().speed ?? 1)
      draw(view)
    },
  }
})
