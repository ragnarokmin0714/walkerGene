import { ease, mix } from '../core/math'
import { defineSketch } from '../core/sketch'
import type { PixelNumberParams } from './types'

const GREEN = { top: [150, 255, 190], bottom: [70, 215, 125], glow: 'rgba(91,234,157,.55)' } as const
const FONT_SIZE = 17
const ROWS = 20
const BASELINE = 15
/** 透明度超過這個值才算亮點 */
const THRESHOLD = 105
const ORIGIN = { x: 8, y: 4 }
const SETTLE_SECONDS = 1.1

/** 先用很小的字級畫一次，每個像素只留全亮或全暗，放大之後就是點陣字 */
function createStamp(font: string) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  let printed = ''

  return (text: string, { top, bottom }: NonNullable<PixelNumberParams['colors']>) => {
    const key = `${text}|${top.join()}|${bottom.join()}`

    if (!ctx || printed === key) return canvas

    printed = key
    ctx.font = font
    // 改尺寸會重設畫布狀態，所以字型要再設一次
    canvas.width = Math.ceil(ctx.measureText(text).width) + 2
    canvas.height = ROWS
    ctx.font = font
    ctx.fillStyle = '#fff'
    ctx.fillText(text, 1, BASELINE)

    const image = ctx.getImageData(0, 0, canvas.width, ROWS)

    for (let i = 0; i < image.data.length; i += 4) {
      const row = Math.floor(i / 4 / canvas.width) / ROWS

      for (let k = 0; k < 3; k++) image.data[i + k] = mix(top[k], bottom[k], row)
      image.data[i + 3] = image.data[i + 3] > THRESHOLD ? 255 : 0
    }

    ctx.putImageData(image, 0, 0)

    return canvas
  }
}

/** 點陣數字：會一路跳到目標值的大數字，帶一圈螢光 */
export default defineSketch<PixelNumberParams>(({ ctx, env, initial, params }) => {
  let shown = initial.from ?? 0
  const stamp = createStamp(`800 ${FONT_SIZE}px ${env.fonts.mono}`)

  return {
    settle: 0,
    frame: (view, dt) => {
      const { value, format = String, colors = GREEN, maxScale = 4 } = params()

      shown = view.still ? value : ease(shown, value, dt, SETTLE_SECONDS)

      const digits = stamp(format(shown), colors)
      const scale = Math.min(maxScale, (view.width - ORIGIN.x * 2) / digits.width)

      ctx.imageSmoothingEnabled = false
      ctx.shadowColor = colors.glow
      ctx.shadowBlur = 14
      ctx.drawImage(digits, ORIGIN.x, ORIGIN.y, digits.width * scale, ROWS * scale)
      ctx.shadowBlur = 0
    },
  }
})
