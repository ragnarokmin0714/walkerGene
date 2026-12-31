import { clamp } from '../core/math'

/** 一塊地方有多暗，0 到 1 */
export type Tone = (x: number, y: number) => number

export interface HatchOptions {
  color: string
  /** 線的範圍：左、上、寬、高 */
  box: readonly [number, number, number, number]
  tone: Tone
  /** 線和線隔多遠 */
  gap: number
  /** 直的線；沒給就是橫的 */
  isUpright?: boolean
  /** 線往旁邊彎多少，畫圓的東西用 */
  bend?: (x: number, y: number) => number
}

/** 一步走多遠；太亮的地方不刻 */
const [STEP, BRIGHT] = [3, 0.07]

/**
 * 銅版畫的刻線：線的間隔固定，暗的地方刻得粗、亮的地方刻得細，最亮的地方斷開。
 * 每一條其實是一塊細長的形狀，全部併成一條路徑一次填滿。
 */
export function hatch(ctx: CanvasRenderingContext2D, shape: Path2D, { box: [left, top, width, height], tone, gap, color, isUpright = false, bend }: HatchOptions) {
  const [long, across] = isUpright ? [height, width] : [width, height]
  const steps = Math.ceil(long / STEP)

  ctx.save()
  ctx.clip(shape)
  ctx.fillStyle = color
  ctx.beginPath()

  for (let line = gap / 2; line < across; line += gap) {
    let edge: [number, number][] = []
    const finish = () => {
      if (edge.length > 1) {
        edge.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
        ctx.closePath()
      }
      edge = []
    }

    for (let i = 0; i <= steps; i++) {
      const [x, y] = isUpright ? [left + line, top + i * STEP] : [left + i * STEP, top + line]
      const dark = clamp(tone(x, y))

      if (dark < BRIGHT) {
        finish()
        continue
      }

      const [half, shift] = [gap * dark * 0.46, bend?.(x, y) ?? 0]

      // 來回各走一趟的邊：前半段接在前面、後半段接在後面
      if (isUpright) edge.push([x + shift + half, y])
      else edge.push([x, y + shift + half])
      edge.unshift(isUpright ? [x + shift - half, y] : [x, y + shift - half])
    }

    finish()
  }

  ctx.fill()
  ctx.restore()
}
