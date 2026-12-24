import { createPen, type Pen } from './pen'
import type { EffectFonts } from './types'

/** web1 那一組特效共用的色票 */
export const INK = {
  text: '#eef2f8',
  dim: '#8c95a6',
  faint: '#566073',
  line: '#2a303d',
  green: '#5bea9d',
  greenDark: '#41c579',
  red: '#ff4358',
  redDark: '#d62b40',
  yellow: '#f7e84a',
  orange: '#f5a142',
  blue: '#62aef7',
} as const

export const createTerminalPen = (ctx: CanvasRenderingContext2D, fonts: EffectFonts): Pen =>
  createPen(ctx, {
    font: fonts.mono, size: 11, color: INK.dim, glow: [[0.35, 'aa'], [0.65, '33']],
  })

/** 圖表類特效最多畫這麼寬，再大就整張放大，字才不會變得太小 */
export const chartWidth = (width: number) => (cssWidth: number): number => Math.min(cssWidth, width)
