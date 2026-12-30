import { clamp, TAU } from '../core/math'
import { PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import type { Lens, Star } from './map'
import type { Point } from '../core/types'

const PILL = 'rgba(248,244,219,.92)'
const EDGE = '#6b6754'
/** 剛出現的點要亮多久，算在整條時間軸裡 */
const FRESH = 0.035
const RUNNERS = 6

/** 畫一格要知道的事 */
export interface Frame {
  pen: Pen
  stars: readonly Star[]
  lens: Lens
  hub: Point
  /** 亮起來的那一團；-1 是沒有 */
  active: number
  /** 只看這一團，其他的退到後面 */
  isAlone: boolean
  /** 時間軸走到哪裡 */
  now: number
  time: number
  width: number
  /** 時間軸上面那一塊有多高 */
  height: number
}

const dot = (path: Path2D, x: number, y: number, radius: number) => {
  path.moveTo(x + radius, y)
  path.arc(x, y, radius, 0, TAU)
}

const strengthOf = ({ active, isAlone }: Frame, i: number): number => (isAlone && i !== active ? 0.3 : 1)

/** 點和點之間的連線；兩端都是發布的畫深一點 */
export function drawLinks(frame: Frame) {
  const { pen: { ctx }, stars, now } = frame

  stars.forEach(({ dots, extra }, i) => {
    const [thin, strong] = [new Path2D(), new Path2D()]
    const join = (from: number, to: number) => {
      const [a, b] = [dots[from], dots[to]]

      if (a.born > now || b.born > now || a === b) return

      const path = a.isBig && b.isBig ? strong : thin

      path.moveTo(a.x, a.y)
      path.lineTo(b.x, b.y)
    }

    dots.forEach(({ parent }, from) => join(from, parent))
    for (const [from, to] of extra) join(from, to)

    ctx.globalAlpha = strengthOf(frame, i)
    ctx.strokeStyle = 'rgba(90,86,64,.2)'
    ctx.lineWidth = 0.7
    ctx.stroke(thin)
    ctx.strokeStyle = 'rgba(60,56,42,.5)'
    ctx.lineWidth = 1
    ctx.stroke(strong)
  })
  ctx.globalAlpha = 1
}

/** 中央連到第 i 團的弧線在哪裡轉彎 */
const bendOf = ([x, y]: Point, end: { x: number, y: number }, i: number): Point =>
  [(x + end.x) / 2 + 14 * Math.sin(i * 2), (y + end.y) / 2 - 14 * Math.cos(i * 2)]

/** 中央到每一團的弧線，亮著的那一條上有小方塊在跑 */
export function drawSpokes(frame: Frame) {
  const { pen, stars, hub, active, now, time } = frame
  const { ctx } = pen

  stars.forEach(({ dots: [core] }, i) => {
    if (!core || core.born > now) return

    const bend = bendOf(hub, core, i)

    ctx.beginPath()
    ctx.moveTo(...hub)
    ctx.quadraticCurveTo(...bend, core.x, core.y)
    ctx.globalAlpha = strengthOf(frame, i)
    ctx.strokeStyle = i === active ? PAPER.ink : 'rgba(60,56,42,.5)'
    ctx.lineWidth = i === active ? 2 : 1
    ctx.stroke()
    ctx.globalAlpha = 1
    if (i !== active) return

    for (let runner = 0; runner < RUNNERS; runner++) {
      const u = (time * 0.55 + runner / RUNNERS) % 1
      const w = 1 - u
      const at = (axis: 0 | 1, end: number) => w * w * hub[axis] + 2 * u * w * bend[axis] + u * u * end

      pen.rect(at(0, core.x) - 2.4, at(1, core.y) - 2.4, 4.8, 4.8, PAPER.ink)
    }
  })
}

/** 每一團分幾批畫：還沒發生的、小點、大點的外圈、大點、剛冒出來的光圈 */
export function drawDots(frame: Frame) {
  const { pen: { ctx }, stars, lens, active, now, width, height } = frame
  const scale = Math.sqrt(lens.zoom) * 1.1

  stars.forEach(({ color, dots }, i) => {
    const [ghost, soft, halo, hard, fresh] = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()]

    for (const { x, y, radius, isBig, born } of dots) {
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) continue
      if (born > now) {
        dot(ghost, x, y, radius * scale * 0.8)
        continue
      }

      const age = (now - born) / FRESH

      dot(isBig ? hard : soft, x, y, radius * scale)
      if (isBig) dot(halo, x, y, radius * scale * 1.75)
      if (age < 1 && now < 1) dot(fresh, x, y, radius * scale + 2 + 7 * age)
    }

    ctx.globalAlpha = strengthOf(frame, i)
    ctx.fillStyle = 'rgba(74,68,40,.13)'
    ctx.fill(ghost)
    ctx.fillStyle = translucent(color, i === active ? 0.8 : 0.55)
    ctx.fill(soft)
    ctx.fillStyle = PILL
    ctx.fill(halo)
    ctx.strokeStyle = translucent(color, 0.45)
    ctx.lineWidth = 0.9
    ctx.stroke(halo)
    ctx.fillStyle = color
    ctx.fill(hard)
    ctx.strokeStyle = translucent(color, 0.6)
    ctx.lineWidth = 1.2
    ctx.stroke(fresh)
  })
  ctx.globalAlpha = 1
}

/** 中央的方塊，外面有一圈一圈的波紋 */
export function drawHub({ pen, hub: [x, y], lens, time, isAlone }: Frame, label?: string) {
  const pulse = time % 2.4 / 2.4

  pen.ring(x, y, 13 + pulse * 26, translucent(PAPER.magenta, 0.5 * (1 - pulse)), 1.5)
  pen.box([x - 13, y - 13, 26, 26], { fill: PAPER.ink, radius: 4 })
  pen.area([[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]], '#fff')
  if (label && lens.zoom < 1.3 && !isAlone) pen.text(label, x, y + 28, { size: 10, align: 'center', weight: 800 })
}

/** 每一團的名牌 */
export function drawNames(frame: Frame) {
  const { pen, stars, lens, active, now, width, height } = frame
  const { ctx } = pen

  stars.forEach(({ color, name, dots: [core] }, i) => {
    if (!core || core.born > now || lens.zoom > 1.3 && i !== active) return

    const isActive = i === active

    ctx.font = `700 10.5px ${pen.font}`

    const wide = ctx.measureText(name).width + 18
    const [x, y] = [clamp(core.x, wide / 2 + 4, width - wide / 2 - 4), clamp(core.y - 19, 14, height - 14)]

    ctx.globalAlpha = strengthOf(frame, i)
    pen.box([x - wide / 2, y - 9.5, wide, 19], { fill: isActive ? color : PILL, stroke: isActive ? color : EDGE, radius: 9.5, lineWidth: 1.2 })
    pen.text(name, x, y + 3.8, { size: 10.5, color: isActive ? '#fff' : PAPER.ink, align: 'center', weight: 700 })
  })
  ctx.globalAlpha = 1
}

/** 拉近時框住那一團的四個角，右上角寫它的數字 */
export function drawFocus({ pen, stars, active, lens, width, height }: Frame, [x, y]: Point, scale: number) {
  const { ctx } = pen
  const reach = stars[active].spread * scale * lens.zoom * 1.5 + 26
  const [left, right] = [Math.max(8, x - reach * 1.25), Math.min(width - 8, x + reach * 1.25)]
  const [top, bottom] = [Math.max(26, y - reach), Math.min(height - 8, y + reach)]

  ctx.globalAlpha = clamp((lens.zoom - 1) / 0.5)
  for (const [cx, sx] of [[left, 1], [right, -1]] as const) {
    for (const [cy, sy] of [[top, 1], [bottom, -1]] as const) {
      pen.poly([[cx, cy + sy * 16], [cx, cy], [cx + sx * 16, cy]], PAPER.ink, 2)
    }
  }

  pen.text(stars[active].note, right, top - 9, { size: 11, align: 'right', weight: 800 })
  ctx.globalAlpha = 1
}
