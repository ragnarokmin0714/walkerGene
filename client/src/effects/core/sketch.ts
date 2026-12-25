import { get2d } from './context'
import { beginFrame, createStage, type StageOptions } from './stage'
import type { EffectEnv, EffectFactory } from './types'

interface Scene<P> {
  ctx: CanvasRenderingContext2D
  env: EffectEnv
  /** 一開始的參數，用來準備資料 */
  initial: P
  /** 目前的參數；每一格都重新拿，才會跟著改變 */
  params: () => P
}

interface Sketch<P> extends Pick<StageOptions, 'designWidth' | 'settle' | 'frame'> {
  /** 換了參數、重畫之前要先做的事，例如重算資料 */
  update?: (next: P, previous: P) => void
}

/**
 * 2D 特效的共同骨架：拿繪圖環境、建立舞台、每格先清空畫布並換成設計稿座標、換參數時重畫。
 * setup 只執行一次，負責準備資料與畫筆，回傳怎麼畫一格。
 */
export function defineSketch<P extends object>(setup: (scene: Scene<P>) => Sketch<P>): EffectFactory<P> {
  return (canvas, initial, env) => {
    let params = initial
    const ctx = get2d(canvas)
    const { frame, update, ...options } = setup({ ctx, env, initial, params: () => params })
    const stage = createStage({
      ...options,
      canvas,
      env,
      frame: (view, dt) => {
        beginFrame(ctx, view)
        frame(view, dt)
      },
    })

    return {
      update: (next) => {
        const previous = params

        params = next
        update?.(next, previous)
        stage.redraw()
      },
      setMotion: stage.setMotion,
      destroy: stage.destroy,
    }
  }
}
