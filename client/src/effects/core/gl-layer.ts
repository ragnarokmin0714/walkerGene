import { getWebgl, getWebgl2 } from './context'

/** 圖層的大小（設計稿像素）與解析度 */
export interface GlView {
  width: number
  height: number
  ratio: number
}

type Painter<F> = (view: GlView, frame: F) => void

function attach<G extends WebGLRenderingContext, F>(canvas: HTMLCanvasElement, gl: G, build: (gl: G) => Painter<F>) {
  let draw: Painter<F> | null = build(gl)

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    draw = null
  })
  canvas.addEventListener('webglcontextrestored', () => {
    draw = build(gl)
  })

  return {
    paint: (view: GlView, frame: F): HTMLCanvasElement => {
      const width = Math.round(view.width * view.ratio)
      const height = Math.round(view.height * view.ratio)

      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      draw?.(view, frame)

      return canvas
    },
    /** 瀏覽器同時只給十幾個 WebGL 環境，離開就還回去 */
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}

/**
 * 2D 特效裡的一層 WebGL：畫在看不到的畫布上，再由 2D 特效整張貼上去。
 * build 編譯著色器並回傳怎麼畫一格；瀏覽器把繪圖環境收走又還回來時會再跑一次。
 */
export function createGlLayer<F>(build: (gl: WebGLRenderingContext) => Painter<F>) {
  const canvas = document.createElement('canvas')

  return attach(canvas, getWebgl(canvas, true), build)
}

/** 同上，但用 WebGL2，而且整張不透明 */
export function createGl2Layer<F>(build: (gl: WebGL2RenderingContext) => Painter<F>) {
  const canvas = document.createElement('canvas')

  return attach(canvas, getWebgl2(canvas), build)
}
