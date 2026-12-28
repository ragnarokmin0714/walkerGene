import { get2d } from '../core/context'
import { clamp } from '../core/math'
import { createCover, loadPicture } from '../core/picture'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chalkOutline } from './outline'
import type { ChalkPhotoParams } from './types'
import type { StageView } from '../core/stage'

/** 描輪廓、停一下、上顏色各要幾秒 */
const [SKETCH, PAUSE, COLOR] = [1.5, 0.7, 1.7]
const END = SKETCH + PAUSE + COLOR
/** 來回抹幾趟 */
const PASSES = 7

export default defineSketch<ChalkPhotoParams>(({ ctx, initial, redraw }) => {
  const { picture, delay = 0, seed = 5 } = initial
  const random = createRandom(seed)
  const listeners = new AbortController()
  const cover = createCover()
  const mask = document.createElement('canvas')
  const maskCtx = get2d(mask)
  /** 每一趟的左右端點都不一樣長，像手抹的 */
  const slips = Array.from({ length: PASSES * 2 + 1 }, () => [random.range(-0.06, 0.02), random.range(-0.5, 0.5)] as const)
  let image: HTMLImageElement | null = null
  let outline: HTMLCanvasElement | null = null
  let time = -delay

  /** 來回抹到第幾成；只留下抹過的部分 */
  const rubbed = (source: HTMLCanvasElement, share: number, { width, height, ratio }: StageView) => {
    const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)]
    const step = h / PASSES
    const total = slips.length - 1
    const reach = share * total

    if (mask.width !== w) mask.width = w
    if (mask.height !== h) mask.height = h
    maskCtx.globalCompositeOperation = 'source-over'
    maskCtx.clearRect(0, 0, w, h)
    maskCtx.lineWidth = step * 1.5
    maskCtx.lineCap = 'round'
    maskCtx.lineJoin = 'round'
    maskCtx.beginPath()
    for (let i = 0; i <= Math.ceil(reach) && i <= total; i++) {
      const [slip, lean] = slips[i]
      const x = i % 2 ? w * (1 - slip) : w * slip
      const y = (i / 2 + 0.25 + lean * 0.3) * step

      if (!i) maskCtx.moveTo(x, y)
      else if (i <= reach) maskCtx.lineTo(x, y)
      else {
        const [before, tilt] = slips[i - 1]
        const k = reach - Math.floor(reach)
        const [fromX, fromY] = [i % 2 ? w * before : w * (1 - before), ((i - 1) / 2 + 0.25 + tilt * 0.3) * step]

        maskCtx.lineTo(fromX + (x - fromX) * k, fromY + (y - fromY) * k)
      }
    }
    maskCtx.stroke()
    maskCtx.globalCompositeOperation = 'source-in'
    maskCtx.drawImage(source, 0, 0, w, h)
    ctx.drawImage(mask, 0, 0, width, height)
  }

  const again = () => {
    if (time >= END) time = SKETCH * 0.35
  }

  loadPicture(picture).then((loaded) => {
    image = loaded
    redraw()
  }, () => undefined)
  ctx.canvas.addEventListener('pointerenter', again, { signal: listeners.signal })
  ctx.canvas.addEventListener('click', again, { signal: listeners.signal })

  return {
    settle: 0,
    dispose: () => listeners.abort(),
    frame: (view, dt) => {
      const { width, height, ratio, still } = view

      if (!image) return

      const photo = cover(image, Math.round(width * ratio), Math.round(height * ratio))

      time += dt
      if (still || time >= END) {
        ctx.drawImage(photo, 0, 0, width, height)

        return
      }

      outline ??= chalkOutline(image, width / height, random)
      rubbed(outline, clamp(time / SKETCH), view)
      if (time > SKETCH + PAUSE) rubbed(photo, clamp((time - SKETCH - PAUSE) / COLOR), view)
    },
  }
})
