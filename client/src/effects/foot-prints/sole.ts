import { createLayer } from '../core/layer'
import { TAU } from '../core/math'
import { createRandom, type Random } from '../core/random'
import type { Step } from './trail'

export type Footing = Pick<Step, 'x' | 'y' | 'heading' | 'foot'>

const INK = '#17181b'

/** 一隻右腳的鞋印，長度是 1；中間的紋路與斑點是沒沾到墨的地方 */
function paintSole(ctx: CanvasRenderingContext2D, random: Random) {
  ctx.translate(0.5, 0.5)
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-0.07, -0.49)
  ctx.bezierCurveTo(0.12, -0.52, 0.2, -0.3, 0.17, -0.12)
  ctx.bezierCurveTo(0.15, 0.02, 0.1, 0.08, 0.11, 0.2)
  ctx.bezierCurveTo(0.14, 0.38, 0.1, 0.49, 0, 0.49)
  ctx.bezierCurveTo(-0.11, 0.49, -0.13, 0.36, -0.1, 0.22)
  ctx.bezierCurveTo(-0.08, 0.08, -0.17, 0, -0.18, -0.16)
  ctx.bezierCurveTo(-0.19, -0.34, -0.16, -0.46, -0.07, -0.49)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = 0.022
  ctx.beginPath()
  for (const y of [-0.4, -0.33, -0.26, -0.19, -0.12, -0.05, 0.14, 0.27, 0.34, 0.41]) {
    ctx.moveTo(-0.2, y + 0.02)
    ctx.quadraticCurveTo(0, y - 0.03, 0.2, y + 0.02)
  }
  ctx.stroke()
  for (let i = 0; i < 150; i++) {
    ctx.globalAlpha = random.range(0.3, 1)
    ctx.beginPath()
    ctx.arc(random.range(-0.2, 0.2), random.range(-0.5, 0.5), random.range(0.002, 0.013), 0, TAU)
    ctx.fill()
  }
}

/** 把鞋印蓋在紙上：腳尖朝前進的方向，左右腳稍微分開；longest 是最大的腳印有多長，鞋印只畫那一張 */
export function createStamp(ctx: CanvasRenderingContext2D, seed = 9) {
  const sole = createLayer(1, 1)

  return ({ x, y, heading, foot }: Footing, length: number, alpha: number, longest: number) => {
    if (alpha < 0.01) return

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(x + Math.cos(heading) * foot * length * 0.24, y + Math.sin(heading) * foot * length * 0.24)
    ctx.rotate(heading + foot * 0.12)
    ctx.scale(foot * length, length)
    ctx.drawImage(sole(0, Math.round(longest * 1.4), (layer) => paintSole(layer, createRandom(seed))), -0.5, -0.5, 1, 1)
    ctx.restore()
  }
}

export type Stamp = ReturnType<typeof createStamp>
