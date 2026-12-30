import { clamp, mix } from '../core/math'
import { along, type Leg } from './road'
import type { Point } from '../core/types'

/** 夜裡和天亮之後，路以外的地方各有多暗 */
const [NIGHT, DAY] = [0.9, 0.09]

/** 天色從暗到亮要跨過多少像素的一半 */
export const DAWN = 180

/** 紙的影子有多寬 */
const SHADE = 22

/** 光暈的兩圈：往外暈多遠、多亮 */
const GLOWS = [[150, 0.5], [34, 0.6]] as const

/** 天色：dawn 以上已經亮了，以下還是夜裡；dusk 是燈關到哪裡，0 到 1 */
export function paintSky(ctx: CanvasRenderingContext2D, area: DOMRect, dawn: number, dusk: number) {
  const sky = ctx.createLinearGradient(0, dawn - DAWN, 0, dawn + DAWN)

  sky.addColorStop(0, `rgb(16 17 21 / ${DAY})`)
  sky.addColorStop(1, `rgb(16 17 21 / ${mix(DAY, NIGHT, dusk)})`)
  ctx.fillStyle = sky
  ctx.fillRect(area.x, area.y, area.width, area.height)
}

const outline = (ctx: CanvasRenderingContext2D, points: readonly Point[]) => {
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
}

/** 夜裡光束周圍的空氣也會亮：先暈一大圈淡的，再貼著邊緣暈一小圈亮的 */
function glow(ctx: CanvasRenderingContext2D, points: readonly Point[], night: number) {
  if (night < 0.01) return

  // 陰影的大小不跟著畫布縮放，所以自己乘上螢幕的倍率
  const scale = ctx.getTransform().a

  ctx.save()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  outline(ctx, points)
  for (const [spread, alpha] of GLOWS) {
    ctx.shadowBlur = spread * scale
    ctx.shadowColor = `rgb(255 255 255 / ${alpha * night})`
    ctx.fill()
  }
  ctx.restore()
}

/** 沿著一條邊往外落下的影子；outward 是大概的方向 */
function shade(ctx: CanvasRenderingContext2D, [from, to]: readonly [Point, Point], outward: number, alpha: number) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const distance = Math.hypot(dx, dy)

  if (distance < 1) return

  const side = Math.sign(dx * outward) * SHADE / distance
  const [x, y] = [-dy * side, dx * side]
  const fade = ctx.createLinearGradient(...from, from[0] + x, from[1] + y)

  fade.addColorStop(0, `rgb(14 15 19 / ${alpha})`)
  fade.addColorStop(0.3, `rgb(14 15 19 / ${alpha * 0.4})`)
  fade.addColorStop(1, 'rgb(14 15 19 / 0)')
  ctx.fillStyle = fade
  ctx.beginPath()
  outline(ctx, [from, to, [to[0] + x, to[1] + y], [from[0] + x, from[1] + y]])
  ctx.fill()
}

/** 一段光走了 t 的樣子；night 是這附近還有多暗，0 到 1 */
export function paintLeg(ctx: CanvasRenderingContext2D, { upper, lower }: Leg, t: number, night: number) {
  const beam = [upper[0], along(upper, t), along(lower, t), lower[0]] as const
  const depth = mix(0.34, 0.1, night)

  glow(ctx, beam, night)
  shade(ctx, [beam[0], beam[1]], -1, depth)
  shade(ctx, [beam[3], beam[2]], 1, depth)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  outline(ctx, beam)
  ctx.fill()
}

/** 折返的地方疊了兩層紙，所以暗一點；shown 是折過去多少了 */
export function paintFold(ctx: CanvasRenderingContext2D, before: Leg, after: Leg, shown: number) {
  const [wall, corner] = [before.upper[1], before.lower[1]]
  const steepness = ([[fromX, fromY], [toX, toY]]: readonly [Point, Point]) => (toY - fromY) / Math.abs(toX - fromX)
  const back = steepness(after.upper)
  // 前一段的下緣和後一段的上緣，離牆多遠會交叉
  const reach = (corner[1] - wall[1]) / (steepness(before.lower) + back)
  const tip: Point = [wall[0] + (wall[0] ? -reach : reach), wall[1] + reach * back]
  const fade = ctx.createLinearGradient(wall[0], 0, tip[0], 0)

  fade.addColorStop(0, `rgb(14 15 19 / ${0.2 * clamp(shown)})`)
  fade.addColorStop(1, `rgb(14 15 19 / ${0.07 * clamp(shown)})`)
  ctx.fillStyle = fade
  ctx.beginPath()
  outline(ctx, [wall, tip, corner])
  ctx.fill()
}
