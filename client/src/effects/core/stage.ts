import type { EffectEnv } from './types'

/** 目前的繪圖範圍，單位是設計稿像素 */
export interface StageView {
  width: number
  height: number
  /** 設計稿像素換算到 CSS 像素的倍率 */
  scale: number
  /** 設計稿像素換算到畫布實際像素的倍率（含螢幕像素比） */
  ratio: number
  /** 停用動態時是 true：會慢慢靠近目標的值要直接到位，因為時間不會前進 */
  still: boolean
}

export interface StageOptions {
  canvas: HTMLCanvasElement
  env: EffectEnv
  /** 依容器大小決定設計稿的寬度；沒給就是 1:1 */
  designWidth?: (cssWidth: number, cssHeight: number) => number
  /** 依螢幕像素比決定畫布的解析度；WebGL 特效可以調低來省效能 */
  pixelRatio?: (devicePixelRatio: number) => number
  /** 畫一格；dt 是距離上一格的秒數，最多 0.1 */
  frame: (view: StageView, dt: number) => void
  /** 停用動態時，先在背景推進幾秒再停住，避免停在空畫面 */
  settle?: number
}

export interface Stage {
  setMotion: (enabled: boolean) => void
  /** 動畫停住時手動重畫一格（例如參數改變、拖曳） */
  redraw: () => void
  destroy: () => void
}

const MAX_DT = 0.1
const MAX_PIXEL_RATIO = 2
const capped = (ratio: number) => Math.min(ratio, MAX_PIXEL_RATIO)

/**
 * 每個特效共用的舞台：負責尺寸、像素比、動畫迴圈，
 * 以及離開畫面或停用動態時暫停。特效本身只需要實作 frame。
 */
export function createStage(options: StageOptions): Stage {
  const { canvas, env, frame, designWidth, pixelRatio = capped, settle = 2 } = options
  const view: StageView = { width: 0, height: 0, scale: 1, ratio: 1, still: !env.motion }
  let motion = env.motion
  let onScreen = true
  let settled = false
  let request = 0
  let previous = 0

  const measure = () => {
    const cssWidth = canvas.clientWidth
    const cssHeight = canvas.clientHeight
    const ratio = pixelRatio(window.devicePixelRatio || 1)
    const width = Math.round(cssWidth * ratio)
    const height = Math.round(cssHeight * ratio)

    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    view.width = designWidth ? designWidth(cssWidth, cssHeight) : cssWidth
    view.scale = view.width ? cssWidth / view.width : 1
    view.height = cssHeight / view.scale
    view.ratio = view.width ? width / view.width : 1
  }

  const draw = (dt: number) => {
    if (view.width >= 2 && view.height >= 2) frame(view, dt)
  }

  const tick = (now: number) => {
    request = requestAnimationFrame(tick)

    const dt = Math.min(MAX_DT, Math.max(0, now - previous) / 1000)

    previous = now
    draw(dt)
  }

  const drawStill = () => {
    if (!settled) {
      for (let t = 0; t < settle; t += MAX_DT) draw(MAX_DT)
      settled = true
    }

    draw(0)
  }

  const sync = () => {
    const shouldRun = motion && onScreen

    if (shouldRun && !request) {
      settled = true
      previous = performance.now()
      request = requestAnimationFrame(tick)
    }

    if (!shouldRun && request) {
      cancelAnimationFrame(request)
      request = 0
    }

    if (!motion) drawStill()
  }

  const resizeObserver = new ResizeObserver(() => {
    measure()
    if (!request) drawStill()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  })

  measure()
  resizeObserver.observe(canvas)
  visibility.observe(canvas)
  sync()

  return {
    setMotion: (enabled) => {
      motion = enabled
      view.still = !enabled
      sync()
    },
    redraw: () => {
      if (!request) draw(0)
    },
    destroy: () => {
      cancelAnimationFrame(request)
      request = 0
      resizeObserver.disconnect()
      visibility.disconnect()
    },
  }
}

/** 2D 特效每格開頭：清空畫布並換成設計稿座標 */
export function beginFrame(ctx: CanvasRenderingContext2D, { width, height, ratio }: StageView) {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, width, height)
}

/** 取得 2D 繪圖環境；拿不到時直接報錯，由元件顯示替代內容 */
export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')

  if (!ctx) throw new Error('Canvas 2D is not available')

  return ctx
}
