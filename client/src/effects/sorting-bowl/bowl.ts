import { TAU, wave } from '../core/math'
import { createRandom } from '../core/random'
import { MOUTH, type Placed } from './model'

export const TINTS = ['#3a8fc9', '#c98f0e', '#d0533f', '#6c5fd0', '#2f9468'] as const
export const INK = '#17140f'
/** 碗有多深 */
export const DEPTH = 98

/** 碗的外形：碗口以下的半個橢圓 */
export function traceBody(ctx: CanvasRenderingContext2D) {
  ctx.beginPath()
  ctx.ellipse(MOUTH.x, MOUTH.y, MOUTH.rx, MOUTH.ry, 0, 0, Math.PI)
  ctx.ellipse(MOUTH.x, MOUTH.y, MOUTH.rx, DEPTH, 0, Math.PI, 0, true)
  ctx.closePath()
}

/** 碗的外面：幾百撇短短的色鉛筆，從底部往外散開，顏色由左到右換 */
export function paintBody(ctx: CanvasRenderingContext2D) {
  const random = createRandom(3)

  ctx.save()
  traceBody(ctx)
  ctx.fillStyle = '#fffdf3'
  ctx.fill()
  ctx.clip()
  ctx.lineCap = 'round'
  for (let i = 0; i < 1500; i++) {
    const angle = random.next() * Math.PI
    const far = Math.sqrt(random.next())
    const [x, y] = [MOUTH.x + Math.cos(angle) * MOUTH.rx * far, MOUTH.y + 6 + Math.sin(angle) * DEPTH * far]
    const heading = Math.atan2(y - MOUTH.y + 34, (x - MOUTH.x) * 0.72) + wave(x * 0.022 + y * 0.03, 2) * 0.5
    const length = random.range(4, 10)
    const band = (x - MOUTH.x) / MOUTH.rx * 2 + 2.5 + random.gauss() * 0.32

    ctx.strokeStyle = TINTS[Math.max(0, Math.min(TINTS.length - 1, Math.floor(band)))]
    ctx.globalAlpha = random.range(0.4, 0.95)
    ctx.lineWidth = random.range(0.8, 1.9)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(heading) * length, y + Math.sin(heading) * length)
    ctx.stroke()
  }
  ctx.restore()
  traceBody(ctx)
  ctx.strokeStyle = '#d9b45a'
  ctx.lineWidth = 1.2
  ctx.stroke()
}

/** 一張紙條：小小的對話框，裡面兩條線當作字 */
export function drawNote(ctx: CanvasRenderingContext2D, { at: [x, y], turn }: Placed, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.beginPath()
  ctx.roundRect(-6.5, -5, 13, 10, 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.moveTo(-3.5, -1.6)
  ctx.lineTo(3.5, -1.6)
  ctx.moveTo(-3.5, 1.6)
  ctx.lineTo(1.5, 1.6)
  ctx.strokeStyle = color
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.restore()
}

/** 看紙條的小傢伙：眼睛跟著紙條轉，偶爾眨一下；看完了就笑 */
export function drawKeeper(ctx: CanvasRenderingContext2D, [x, y]: readonly [number, number], look: number, time: number, isHappy: boolean) {
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(x, y, 17, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  for (const side of [-1, 1]) {
    const eye = x + side * 5 + look * 4
    const tall = time % 2.7 < 0.13 ? 0.4 : 3.4

    ctx.beginPath()
    if (isHappy) ctx.arc(eye, y + 1, 3, Math.PI * 1.1, Math.PI * 1.9)
    else {
      ctx.moveTo(eye, y - tall)
      ctx.lineTo(eye, y + tall)
    }
    ctx.stroke()
  }
}
