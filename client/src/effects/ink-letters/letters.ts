import { get2d } from '../core/context'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 每隔幾個像素取一個點；墨滴的半徑比這個大一點，才會黏成一整塊 */
export const GAP = 3.6

/** 把字畫出來，再從有墨的地方均勻取點；字型是畫布在 CSS 裡繼承到的那一種 */
export function sampleLetters(lines: readonly string[], width: number, height: number, font: string, random: Random): Point[] {
  const canvas = document.createElement('canvas')

  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)

  const ctx = get2d(canvas)

  ctx.font = `100px ${font}`
  // 墨會往外脹一點，字和字之間要留空
  ctx.letterSpacing = '9px'

  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
  const size = Math.min(width * 0.94 / widest * 100, height / lines.length * 0.82)

  ctx.font = `${size}px ${font}`
  ctx.letterSpacing = `${size * 0.09}px`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => {
    const y = height / 2 + (i - (lines.length - 1) / 2) * size * 1.12

    ctx.fillText(line, width / 2, y)
  })

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const points: Point[] = []

  for (let y = GAP / 2; y < height; y += GAP) {
    for (let x = GAP / 2; x < width; x += GAP) {
      if (data[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] > 128) {
        points.push([x + random.range(-0.7, 0.7), y + random.range(-0.7, 0.7)])
      }
    }
  }

  return points
}
