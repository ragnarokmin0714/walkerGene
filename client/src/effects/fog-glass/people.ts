import type { FogGlassParams } from './types'

type Pen = CanvasRenderingContext2D

/**
 * 一個走路的背影，腳底在 0,0、身高 1。
 * stride 是步伐，-1 到 1；coat 是大衣下襬有多寬。
 */
function paintPerson(ctx: Pen, stride: number, coat: number) {
  ctx.beginPath()
  ctx.ellipse(0, -0.925, 0.05, 0.065, 0, 0, Math.PI * 2)
  ctx.fill()
  // 脖子、肩膀到大衣下襬
  ctx.beginPath()
  ctx.moveTo(-0.025, -0.88)
  ctx.lineTo(0.025, -0.88)
  ctx.quadraticCurveTo(0.03, -0.84, 0.1, -0.815)
  ctx.quadraticCurveTo(0.135, -0.79, 0.135, -0.7)
  ctx.lineTo(0.145, -0.44)
  ctx.lineTo(0.105, -0.43)
  ctx.lineTo(0.1, -0.5)
  ctx.quadraticCurveTo(coat * 0.9, -0.34, coat + stride * 0.012, -0.2)
  ctx.quadraticCurveTo(0, -0.17, -coat + stride * 0.012, -0.2)
  ctx.quadraticCurveTo(-coat * 0.9, -0.34, -0.1, -0.5)
  ctx.lineTo(-0.105, -0.43)
  ctx.lineTo(-0.145, -0.44)
  ctx.lineTo(-0.135, -0.7)
  ctx.quadraticCurveTo(-0.135, -0.79, -0.1, -0.815)
  ctx.quadraticCurveTo(-0.03, -0.84, -0.025, -0.88)
  ctx.fill()
  // 兩條腿：從後面看，走路時一隻腳比較高
  ctx.lineCap = 'round'
  ctx.lineWidth = 0.062
  for (const side of [-1, 1]) {
    const lift = Math.max(0, stride * side) * 0.05

    ctx.beginPath()
    ctx.moveTo(side * 0.045, -0.3)
    ctx.lineTo(side * 0.048, -0.04 - lift)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(side * 0.055, -0.018 - lift, 0.04, 0.02, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** 牽手的兩個人中間那兩隻手 */
function paintHands(ctx: Pen) {
  ctx.lineWidth = 0.035
  ctx.beginPath()
  ctx.moveTo(-0.115, -0.72)
  ctx.quadraticCurveTo(-0.09, -0.5, 0, -0.45)
  ctx.quadraticCurveTo(0.09, -0.5, 0.115, -0.68)
  ctx.stroke()
}

/** 遠遠的幾棵枯樹，越遠越淡 */
const TRUNKS = [[0.13, 0.5, 0.2], [0.24, 0.3, 0.1], [0.79, 0.36, 0.13], [0.9, 0.56, 0.22], [0.68, 0.24, 0.08]] as const

function paintTrunks(ctx: Pen, size: number) {
  ctx.lineCap = 'round'
  for (const [x, tall, alpha] of TRUNKS) {
    ctx.save()
    ctx.translate(x * size, size * 0.8)
    ctx.scale(tall * size, tall * size)
    ctx.strokeStyle = `rgba(35, 38, 42, ${alpha})`
    ctx.lineWidth = 0.035
    ctx.beginPath()
    ctx.moveTo(0, 0.1)
    ctx.quadraticCurveTo(0.03, -0.5, -0.01, -1)
    for (const [from, side, reach] of [[-0.42, 1, 0.3], [-0.55, -1, 0.34], [-0.7, 1, 0.24], [-0.8, -1, 0.18]]) {
      ctx.moveTo(0.012, from)
      ctx.quadraticCurveTo(side * reach * 0.6, from - 0.08, side * reach, from - 0.3)
    }
    ctx.stroke()
    ctx.restore()
  }
}

/** 霧裡的地面和人；time 停住時人也停住 */
export function paintScene(ctx: Pen, { scene }: FogGlassParams, size: number, time: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, size)

  sky.addColorStop(0, '#eceded')
  sky.addColorStop(0.55, '#d3d5d6')
  sky.addColorStop(0.78, '#a9acae')
  sky.addColorStop(1, '#6f7274')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, size, size)
  paintTrunks(ctx, size)

  const stride = Math.sin(time * 3.4)
  const people = scene === 'walker' ? [{ x: 0.5, tall: 0.66, coat: 0.13, sway: 1 }] : [
    { x: 0.42, tall: 0.55, coat: 0.1, sway: 1 }, { x: 0.58, tall: 0.51, coat: 0.13, sway: -1 },
  ]

  ctx.fillStyle = '#1b1d20'
  ctx.strokeStyle = '#1b1d20'
  for (const { x, tall, coat, sway } of people) {
    ctx.save()
    ctx.translate((x + stride * sway * 0.004) * size, (0.86 - Math.abs(stride) * 0.006) * size)
    ctx.scale(tall * size, tall * size)
    paintPerson(ctx, stride * sway, coat)
    ctx.restore()
  }
  if (scene === 'couple') {
    ctx.save()
    ctx.translate(size * 0.5, size * 0.86)
    ctx.scale(size * 0.53, size * 0.53)
    paintHands(ctx)
    ctx.restore()
  }
  // 腳邊的霧最濃
  const mist = ctx.createLinearGradient(0, size * 0.62, 0, size)

  mist.addColorStop(0, 'rgba(236, 238, 239, 0)')
  mist.addColorStop(1, 'rgba(236, 238, 239, 0.75)')
  ctx.fillStyle = mist
  ctx.fillRect(0, 0, size, size)
}
