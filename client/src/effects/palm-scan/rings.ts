import { clamp, TAU } from '../core/math'

/** 一段一段的環：內外半徑（相對於整個環）、轉速、每一段的起點與長度（度） */
interface Band {
  inner: number
  outer: number
  spin: number
  colors: readonly [string, string]
  parts: readonly (readonly [number, number])[]
}

const LIME = '#c6e83a'
const [LEAF, TEAL] = ['#7ccf5e', '#2f7f63']

const BANDS: readonly Band[] = [
  {
    inner: 0.8,
    outer: 1,
    spin: 0.22,
    colors: [LEAF, TEAL],
    parts: [[-76, 36], [-34, 34], [6, 38], [60, 32], [98, 36], [140, 34], [182, 32], [220, 40]],
  },
  {
    inner: 0.5,
    outer: 0.62,
    spin: -0.4,
    colors: [TEAL, LEAF],
    parts: [
      [0, 28], [33, 8], [46, 12], [62, 30], [98, 10], [112, 26], [144, 14], [162, 36], [204, 10],
      [219, 22], [247, 30], [283, 8], [296, 18], [320, 34],
    ],
  },
]

const rad = (degrees: number) => degrees * Math.PI / 180

/** 指尖的掃描環：中心在原點，外緣半徑是 1 */
export function drawTarget(ctx: CanvasRenderingContext2D, time: number, turn: number) {
  for (const { inner, outer, spin, colors, parts } of BANDS) {
    const paint = ctx.createLinearGradient(-outer, -outer, outer, outer)

    paint.addColorStop(0, colors[0])
    paint.addColorStop(1, colors[1])
    ctx.save()
    ctx.rotate(time * spin + turn * Math.sign(spin))
    ctx.strokeStyle = paint
    ctx.lineWidth = outer - inner
    for (const [start, length] of parts) {
      ctx.beginPath()
      ctx.arc(0, 0, (inner + outer) / 2, rad(start), rad(start + length))
      ctx.stroke()
    }
    ctx.restore()
  }

  ctx.save()
  ctx.rotate(time * 0.6 - turn)
  ctx.strokeStyle = LIME
  for (const [radius, width, count] of [[0.3, 0.07, 48], [0.71, 0.05, 90]]) {
    ctx.lineWidth = width
    ctx.setLineDash([radius * TAU / count * 0.4, radius * TAU / count * 0.6])
    ctx.globalAlpha *= radius > 0.5 ? 0.45 : 1
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, TAU)
    ctx.stroke()
  }
  ctx.restore()
}

/** 罩住整隻手的雙環；progress 是畫到幾成 */
export function drawAreaRing(ctx: CanvasRenderingContext2D, radius: number, progress: number, turn: number) {
  const paint = ctx.createLinearGradient(-radius, -radius, radius, radius)
  const sweep = TAU * clamp(progress)

  paint.addColorStop(0, '#93d441')
  paint.addColorStop(1, '#1f8a49')
  ctx.save()
  ctx.rotate(turn - TAU / 4)
  ctx.strokeStyle = paint
  ctx.fillStyle = paint
  for (const [scale, width] of [[1, 9], [0.915, 2], [0.83, 7]]) {
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(0, 0, radius * scale, 0, sweep)
    ctx.stroke()
  }
  for (let i = 0; i < 24 * clamp(progress); i++) {
    ctx.save()
    ctx.rotate(i / 24 * TAU)
    ctx.fillRect(radius * 0.915 - 10, -5, 20, 10)
    ctx.restore()
  }
  ctx.restore()
}
