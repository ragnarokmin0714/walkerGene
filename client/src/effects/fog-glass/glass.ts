import { get2d } from '../core/context'
import type { Point } from '../core/types'

/** 模糊的那張縮得很小再放大，自然就糊了 */
const BLUR = 22
/** 抹開之後大約幾秒會再起霧 */
const RETURN = 14

/** 一塊畫一次就留著用的正方形畫布 */
function plate(size: number) {
  const canvas = document.createElement('canvas')

  canvas.width = size
  canvas.height = size

  return get2d(canvas)
}

/** 起霧的玻璃：記得哪裡還有霧，並把清楚的景色和起霧的景色疊在一起 */
export function createGlass(size: number) {
  const [clear, blurred, fog, glass] = [plate(size * 2), plate(BLUR), plate(size), plate(size)]
  let haze = 0

  fog.fillStyle = '#fff'
  fog.fillRect(0, 0, size, size)
  clear.scale(2, 2)

  return {
    wipe: ([x, y]: Point, radius: number) => {
      const pad = fog.createRadialGradient(x, y, radius * 0.45, x, y, radius)

      pad.addColorStop(0, 'rgba(0, 0, 0, 0.6)')
      pad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      fog.globalCompositeOperation = 'destination-out'
      fog.fillStyle = pad
      fog.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    },
    /** 慢慢再起霧；一次加太少會被捨去成零，所以攢一點再加 */
    gather: (dt: number) => {
      haze += dt
      if (haze < 0.12) return

      fog.globalCompositeOperation = 'source-over'
      fog.fillStyle = `rgba(255, 255, 255, ${haze * 2.6 / RETURN})`
      fog.fillRect(0, 0, size, size)
      haze = 0
    },
    paint: (ctx: CanvasRenderingContext2D, scene: (ctx: CanvasRenderingContext2D) => void) => {
      scene(clear)
      blurred.drawImage(clear.canvas, 0, 0, BLUR, BLUR)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(clear.canvas, 0, 0, size, size)
      // 糊掉的景色蓋上一層白，只留下霧還在的地方
      glass.globalCompositeOperation = 'source-over'
      glass.clearRect(0, 0, size, size)
      glass.drawImage(blurred.canvas, 0, 0, size, size)
      glass.fillStyle = 'rgba(247, 248, 249, 0.62)'
      glass.fillRect(0, 0, size, size)
      glass.globalCompositeOperation = 'destination-in'
      glass.drawImage(fog.canvas, 0, 0)
      ctx.drawImage(glass.canvas, 0, 0, size, size)
    },
  }
}
