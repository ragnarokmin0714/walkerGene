import { get2d } from '../core/context'
import { clamp, smooth } from '../core/math'
import { coverBox } from '../core/picture'
import type { Random } from '../core/random'

/** 描輪廓用的寬度；粉筆本來就粗，不必太細 */
const WIDTH = 420
/** 明暗差多少開始看得到、多少算最白 */
const [FAINT, STRONG] = [26, 150]

/** 找出照片裡明暗變化大的地方，畫成帶顆粒的白色粉筆線 */
export function chalkOutline(image: HTMLImageElement, shape: number, random: Random): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  const [width, height] = [WIDTH, Math.round(WIDTH / shape)]

  canvas.width = width
  canvas.height = height

  const ctx = get2d(canvas)
  const [w, h] = [Math.round(width / 2.4), Math.round(height / 2.4)]

  // 先縮小再放大，等於糊一點點；樹葉和沙子才不會變成滿滿的雜點
  ctx.drawImage(image, ...coverBox(image, width, height), 0, 0, w, h)
  ctx.drawImage(canvas, 0, 0, w, h, 0, 0, width, height)

  const { data } = ctx.getImageData(0, 0, width, height)
  const light = Float32Array.from({ length: width * height }, (_, i) =>
    data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11)
  const chalk = ctx.createImageData(width, height)

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const [up, down] = [i - width, i + width]
      const across = light[up + 1] + 2 * light[i + 1] + light[down + 1] - light[up - 1] - 2 * light[i - 1] - light[down - 1]
      const along = light[down - 1] + 2 * light[down] + light[down + 1] - light[up - 1] - 2 * light[up] - light[up + 1]
      const strength = smooth(clamp((Math.hypot(across, along) - FAINT) / (STRONG - FAINT)))
      // 粉筆只沾到黑板凸起來的地方
      const grain = random.next() < 0.22 ? 0.25 : random.range(0.7, 1)

      chalk.data.set([246, 244, 232, 255 * (strength * grain + light[i] / 255 * 0.12 * random.next())], i * 4)
    }
  }
  ctx.putImageData(chalk, 0, 0)

  return canvas
}
