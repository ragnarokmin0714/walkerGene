/** 畫布上使用的字型，值是可以直接放進 ctx.font 的 font-family */
export interface EffectFonts {
  mono: string
  sans: string
  display: string
}

export interface EffectEnv {
  fonts: EffectFonts
  /** false 時只畫一張靜止畫面，不跑動畫 */
  motion: boolean
}

/** 已經掛上畫布的特效 */
export interface EffectInstance<P> {
  /** 參數變動時更新，不需要重新建立 */
  update: (params: P) => void
  setMotion: (enabled: boolean) => void
  /** 停止迴圈並移除所有監聽 */
  destroy: () => void
}

export type EffectFactory<P> = (
  canvas: HTMLCanvasElement,
  params: P,
  env: EffectEnv,
) => EffectInstance<P>

export type Point = readonly [number, number]
