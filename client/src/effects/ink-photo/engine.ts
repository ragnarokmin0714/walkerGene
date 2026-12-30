import { clamp } from '../core/math'
import { loadPicture } from '../core/picture'
import { createRandom } from '../core/random'
import { defineShader } from '../core/shader'
import { createScreenShader } from '../core/webgl'
import { FRAGMENT } from './shader'
import type { InkPhotoParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

/** 暈完一張要幾秒 */
const SPREAD = 3.2

/** 把照片交給顯示卡；y 軸翻過來，和畫面同一個方向 */
function upload(gl: WebGLRenderingContext, image: HTMLImageElement, unit: number) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
}

/** 像 object-fit: cover：太寬就裁左右，太高就裁上下 */
const coverOf = ({ naturalWidth, naturalHeight }: HTMLImageElement, { width, height }: StageView): Point => {
  const ratio = width / height / (naturalWidth / naturalHeight)

  return ratio < 1 ? [ratio, 1] : [1, 1 / ratio]
}

export default defineShader<InkPhotoParams>(({ pictures, delay, seed = 4 }, redraw) => {
  const random = createRandom(seed)
  const images: HTMLImageElement[] = []
  const anywhere = (): Point => [random.range(0.25, 0.75), random.range(0.3, 0.7)]
  let current = 0
  /** 正在被蓋過去的那一張；null 是白紙 */
  let previous: number | null = delay === undefined ? 0 : null
  let origin = anywhere()
  /** 現在這一張從什麼時候開始暈；不用等的第一張一開始就暈好了 */
  const first = delay ?? -SPREAD
  let start = first
  let lastHit: InkPhotoParams['hit']
  let touched = false

  const next = (time: number, { at = anywhere(), to = (current + 1) % images.length }: { at?: Point, to?: number }, onReveal?: (index: number) => void) => {
    previous = current
    current = to
    origin = at
    start = time
    onReveal?.(current)
  }

  Promise.all(pictures.map(loadPicture)).then((loaded) => {
    images.push(...loaded)
    redraw()
  }, () => undefined)

  return {
    settle: 0,
    pixelRatio: (ratio) => Math.min(ratio, 1.5),
    build: (gl) => {
      const locate = createScreenShader(gl, FRAGMENT)
      const names = ['before', 'after', 'size', 'beforeFit', 'afterFit', 'origin', 'progress', 'empty', 'blank', 'seed'] as const
      const uniforms = Object.fromEntries(names.map((name) => [name, locate(name)]))
      let ready = false

      return ({ view, time, params: { hit, every, onReveal } }) => {
        if (!images.length) {
          // 還沒載好：要從白紙暈開的先鋪白紙，其他的讓墊在下面的照片露出來
          gl.uniform1f(uniforms.empty, previous === null ? 0 : 1)
          gl.uniform1f(uniforms.blank, 1)
          gl.uniform1f(uniforms.progress, -1)
          start = time + first

          return
        }

        // 每一張各佔一個貼圖單元，換照片時只要改號碼
        if (!ready) images.forEach((image, unit) => upload(gl, image, unit))
        ready = true
        if (hit !== lastHit) {
          lastHit = hit
          touched = true
          if (hit) next(time, { at: hit.at && [hit.at[0], 1 - hit.at[1]], to: hit.to }, onReveal)
        }
        if (every && !touched && !view.still && time - start > every) next(time, {}, onReveal)

        gl.uniform1i(uniforms.before, previous ?? current)
        gl.uniform1i(uniforms.after, current)
        gl.uniform2f(uniforms.size, gl.drawingBufferWidth, gl.drawingBufferHeight)
        gl.uniform2f(uniforms.beforeFit, ...coverOf(images[previous ?? current], view))
        gl.uniform2f(uniforms.afterFit, ...coverOf(images[current], view))
        gl.uniform2f(uniforms.origin, ...origin)
        gl.uniform1f(uniforms.empty, 0)
        gl.uniform1f(uniforms.blank, previous === null ? 1 : 0)
        gl.uniform1f(uniforms.seed, seed + current * 7.3)
        gl.uniform1f(uniforms.progress, view.still ? 1 : clamp((time - start) / SPREAD))
      }
    },
  }
})
