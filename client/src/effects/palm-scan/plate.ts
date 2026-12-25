import { smooth } from '../core/math'
import type { Pen } from '../core/pen'
import type { StageView } from '../core/stage'

const INK = '#04160e'

interface PlateText {
  title: string
  subtitle: string
  font: string
}

/** 兩頭是弧形的警示牌，從中間往兩邊打開，再打上字；since 回傳某個時間點之後的進度 */
export function drawPlate(
  pen: Pen,
  { width, height }: StageView,
  { title, subtitle, font }: PlateText,
  since: (delay: number, length: number) => number,
) {
  const { ctx } = pen
  const open = smooth(since(0, 0.4))
  const full = Math.min(width * 0.9, height * 1.65)
  const [half, tall] = [full / 2 * open, full * 0.12]
  const [bow, gap] = [full * 0.08 * open, Math.max(5, full * 0.009)]
  const paint = ctx.createLinearGradient(-half, 0, half, 0)

  if (!open) return

  paint.addColorStop(0, '#2fae7c')
  paint.addColorStop(0.5, '#1f9a76')
  paint.addColorStop(1, '#137a6b')
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.globalAlpha = 0.86
  ctx.beginPath()
  ctx.moveTo(-half + bow, -tall)
  ctx.lineTo(half - bow, -tall)
  ctx.quadraticCurveTo(half + bow, 0, half - bow, tall)
  ctx.lineTo(-half + bow, tall)
  ctx.quadraticCurveTo(-half - bow, 0, -half + bow, -tall)
  ctx.fillStyle = paint
  ctx.fill()
  for (const y of [-tall - gap, tall + gap]) pen.line([-half + bow, y], [half - bow, y], '#3ccf95', 2)

  ctx.font = `400 100px ${font}`
  ctx.textBaseline = 'middle'
  ctx.globalAlpha = 1

  const size = 86 * full / Math.max(1, ctx.measureText(title).width)
  const typed = title.slice(0, Math.ceil(title.length * since(0.25, 0.45)))

  pen.text(typed, 0, -size * 0.42, { size, font, align: 'center', color: INK })
  // 字型只有一種粗細，描邊讓它粗一點
  ctx.strokeStyle = INK
  ctx.lineWidth = size * 0.045
  ctx.strokeText(typed, 0, -size * 0.42)
  ctx.globalAlpha = since(0.7, 0.2)
  pen.text(subtitle, 0, size * 0.85, { size: size * 0.7, font, align: 'center', color: INK })
  ctx.restore()
}
