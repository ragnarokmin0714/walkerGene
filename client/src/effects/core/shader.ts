import { getWebgl } from './context'
import { createStage, type StageOptions, type StageView } from './stage'
import type { EffectFactory } from './types'

interface ShaderFrame<P> {
  view: StageView
  /** 從開始到現在的秒數，已經乘上流速 */
  time: number
  params: P
}

interface ShaderSketch<P> extends Pick<StageOptions, 'pixelRatio' | 'settle' | 'fps'> {
  /** 編譯著色器，回傳怎麼畫一格；失去繪圖環境又拿回來時會再跑一次 */
  build: (gl: WebGLRenderingContext) => (frame: ShaderFrame<P>) => void
}

/**
 * WebGL 特效的共同骨架：拿繪圖環境、建立舞台、失去環境時重建、離開時還回去。
 * redraw 給晚一點才載好的東西用（例如照片）：動畫停住時手動重畫一格。
 */
export function defineShader<P extends { speed?: number }>(
  setup: (initial: P, redraw: () => void) => ShaderSketch<P>,
): EffectFactory<P> {
  return (canvas, initial, env) => {
    let params = initial
    let time = 0
    let redraw: () => void = () => undefined
    const gl = getWebgl(canvas)
    const { build, ...options } = setup(initial, () => redraw())
    const listeners = new AbortController()
    let draw: ReturnType<typeof build> | null = build(gl)

    const stage = createStage({
      ...options,
      canvas,
      env,
      frame: (view, dt) => {
        time += dt * (params.speed ?? 1)
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
        draw?.({ view, time, params })
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
    })

    redraw = stage.redraw

    // 顯示卡被別的分頁搶走時會失去環境；先停住，還回來再重建
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      draw = null
    }, { signal: listeners.signal })
    canvas.addEventListener('webglcontextrestored', () => {
      draw = build(gl)
      stage.redraw()
    }, { signal: listeners.signal })

    return {
      update: (next) => {
        params = next
        stage.redraw()
      },
      setMotion: stage.setMotion,
      destroy: () => {
        listeners.abort()
        stage.destroy()
        // 瀏覽器同時只給十幾個 WebGL 環境，離開就還回去
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      },
    }
  }
}
