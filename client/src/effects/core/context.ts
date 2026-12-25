/** 瀏覽器不給繪圖環境，例如沒有 WebGL。這不是程式的錯，元件會改放替代內容 */
export class UnsupportedError extends Error {}

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')

  if (!ctx) throw new UnsupportedError('Canvas 2D is not available')

  return ctx
}

export function getWebgl(canvas: HTMLCanvasElement): WebGLRenderingContext {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })

  if (!gl) throw new UnsupportedError('WebGL is not available')

  return gl
}
