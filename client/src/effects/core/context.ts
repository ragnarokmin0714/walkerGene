/** 瀏覽器不給繪圖環境，例如沒有 WebGL。這不是程式的錯，元件會改放替代內容 */
export class UnsupportedError extends Error {}

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')

  if (!ctx) throw new UnsupportedError('Canvas 2D is not available')

  return ctx
}

/** 整片都由著色器決定顏色時不需要抗鋸齒；要畫線條與模型時才打開 */
export function getWebgl(canvas: HTMLCanvasElement, antialias = false): WebGLRenderingContext {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias })

  if (!gl) throw new UnsupportedError('WebGL is not available')

  return gl
}

/** WebGL2：陰影要直接比較深度、材質要知道相鄰像素差多少時才需要。整張不透明 */
export function getWebgl2(canvas: HTMLCanvasElement): WebGL2RenderingContext {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true })

  if (!gl) throw new UnsupportedError('WebGL2 is not available')

  return gl
}
