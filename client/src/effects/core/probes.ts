import { turnOf } from './desk'
import { mix, smooth, TAU } from './math'
import { translucent, type Pen } from './pen'
import type { Random } from './random'
import type { Point } from './types'

interface ProbeOptions {
  center: Point
  /** 編號排在離中心多遠的圈上 */
  radius: number
  /** 依序輪流使用的顏色 */
  colors: readonly string[]
  count: number
}

interface Probe {
  color: string
  tag: Point
  /** 探進去的那一頭繞著哪裡晃：離中心多遠、角度、快慢 */
  depth: number
  angle: number
  pace: number
}

/** 輪到一個編號亮多久 */
const TURN = 1.5
const TICKS = 132

/** 二次曲線上走到 k 的位置 */
const along = ([ax, ay]: Point, [bx, by]: Point, [cx, cy]: Point, k: number): Point => {
  const u = 1 - k

  return [u * u * ax + 2 * u * k * bx + k * k * cx, u * u * ay + 2 * u * k * by + k * k * cy]
}

/** 外面一圈刻度，圈上的編號各拉一條線探進中央；輪流亮起來，光點沿著線跑進去 */
export function createProbes(pen: Pen, random: Random, { center: [cx, cy], radius, colors, count }: ProbeOptions) {
  const { ctx } = pen
  const probes = Array.from({ length: count }, (_, i): Probe => {
    const angle = -Math.PI / 2 + TAU * (i + 0.5) / count

    return {
      color: colors[i % colors.length],
      tag: [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius],
      depth: random.range(0.16, 0.52),
      angle: angle + random.range(-0.5, 0.5),
      pace: random.range(0.3, 0.8),
    }
  })

  const drawDial = (time: number, color: string) => {
    for (let i = 0; i < TICKS; i++) {
      const angle = TAU * i / TICKS + time * 0.01
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      const out = radius * (i % 11 ? 1.035 : 1.06)

      pen.line([cx + cos * radius, cy + sin * radius], [cx + cos * out, cy + sin * out], translucent(color, i % 11 ? 0.3 : 0.7), 1)
    }

    for (const [size, from, length, spin] of [[0.93, 0, 1.4, 0.12], [1.1, 2, 0.5, -0.17], [1.1, 4.4, 0.8, -0.17]]) {
      pen.ring(cx, cy, radius * size, translucent(color, 0.45), 1, from + time * spin, from + length + time * spin)
    }
  }

  const drawProbe = ({ color, tag, depth, angle, pace }: Probe, index: number, time: number, isOn: boolean) => {
    const reach = radius * (depth + 0.05 * Math.sin(time * pace + index))
    const turn = angle + 0.25 * Math.sin(time * pace * 0.7 + index * 2)
    const tip: Point = [cx + Math.cos(turn) * reach, cy + Math.sin(turn) * reach]
    const bend: Point = [
      mix(tag[0], tip[0], 0.4) + (tip[1] - tag[1]) * 0.22,
      mix(tag[1], tip[1], 0.4) - (tip[0] - tag[0]) * 0.22,
    ]
    const points = Array.from({ length: 19 }, (_, i) => along(tag, bend, tip, i / 18))
    const [x, y] = tip

    pen.poly(points, translucent(color, isOn ? 0.9 : 0.5), isOn ? 2 : 1)
    if (isOn) pen.poly(points, translucent(color, 0.25), 6)
    pen.ring(x, y, isOn ? 10 : 5, translucent(color, 0.8), 1)
    pen.disc(x, y, isOn ? 3 : 1.8, '#ffffff')
    if (!isOn) return

    const [headX, headY] = along(tag, bend, tip, smooth(time / TURN % 1))

    pen.glow(x, y, 26, color, 0.7)
    pen.glow(headX, headY, 15, color)
    pen.disc(headX, headY, 2.4, '#ffffff')
  }

  const drawTag = ({ color, tag: [x, y] }: Probe, index: number, isOn: boolean) => {
    pen.box([x - 12, y - 9, 24, 18], { fill: isOn ? color : '#05070c', stroke: color, radius: 0 })
    pen.text(String(index + 1).padStart(2, '0'), x, y + 4, {
      size: 11, weight: 700, align: 'center', color: isOn ? '#05070c' : color,
    })
  }

  return (time: number, dialColor: string) => {
    const on = turnOf(time, TURN, count)

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    drawDial(time, dialColor)
    probes.forEach((probe, i) => drawProbe(probe, i, time, i === on))
    ctx.restore()
    probes.forEach((probe, i) => drawTag(probe, i, i === on))
  }
}
