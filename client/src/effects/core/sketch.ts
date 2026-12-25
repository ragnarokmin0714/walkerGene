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
  /** 動畫停住時手動重畫一格，例如拖曳；setup 執行完之後才能用 */
  redraw: () => void
}

type Size = readonly [width: number, height: number]

interface Sketch<P> extends Pick<StageOptions, 'designWidth' | 'settle' | 'frame'> {
  /**
   * 設計稿的寬和高；給了就整張一起縮放、放在正中央，不跟著容器變形，也就不必給 designWidth。
   * 寬的和窄的容器要用不同排法時給函式，容器大小一變就會重新問一次。
   */
  design?: Size | ((cssWidth: number, cssHeight: number) => Size)
  /** 換了參數、重畫之前要先做的事，例如重算資料 */
  update?: (next: P, previous: P) => void
  /** 離開時要另外收拾的東西，例如 WebGL 圖層 */
  dispose?: () => void
}

/** 寬和高都放得下整張設計稿的最小寬度 */
const containing = ([width, height]: Size, cssWidth: number, cssHeight: number): number =>
  cssHeight ? Math.max(width, height * cssWidth / cssHeight) : width

/**
 * 2D 特效的共同骨架：拿繪圖環境、建立舞台、每格先清空畫布並換成設計稿座標、換參數時重畫。
 * setup 只執行一次，負責準備資料與畫筆，回傳怎麼畫一格。
 */
export function defineSketch<P extends object>(setup: (scene: Scene<P>) => Sketch<P>): EffectFactory<P> {
  return (canvas, initial, env) => {
    let params = initial
    let redraw: () => void = () => undefined
    let size: Size = [0, 0]
    const ctx = get2d(canvas)
    const { frame, update, design, dispose, ...options } = setup({
      ctx, env, initial, params: () => params, redraw: () => redraw(),
    })
    const stage = createStage({
      ...options,
      ...(design && {
        designWidth: (cssWidth: number, cssHeight: number) => {
          size = typeof design === 'function' ? design(cssWidth, cssHeight) : design

          return containing(size, cssWidth, cssHeight)
        },
      }),
      canvas,
      env,
      frame: (view, dt) => {
        beginFrame(ctx, view)
        if (design) ctx.translate((view.width - size[0]) / 2, (view.height - size[1]) / 2)
        frame(view, dt)
      },
    })

    redraw = stage.redraw

    return {
      update: (next) => {
        const previous = params

        params = next
        update?.(next, previous)
        stage.redraw()
      },
      setMotion: stage.setMotion,
      destroy: () => {
        stage.destroy()
        dispose?.()
      },
    }
  }
}
