import { createPen, type Pen } from './pen'
import type { EffectFonts } from './types'

/** 淺色紙面那一組特效共用的色票；它們畫的是深色的線，背景要放淺色的紙 */
export const PAPER = {
  ink: '#17140f',
  wine: '#7a0d28',
  magenta: '#cf2aa8',
  pink: '#e868e8',
  violet: '#9a55e0',
  mint: '#46b588',
  green: '#3f8a1f',
  blue: '#4d93bd',
  brown: '#6e1410',
  dim: '#7d7963',
  faint: '#aca78c',
  card: '#dcd7bd',
  sheet: '#f8f4db',
} as const

export const createPaperPen = (ctx: CanvasRenderingContext2D, fonts: EffectFonts): Pen =>
  createPen(ctx, { font: fonts.mono, size: 9.6, color: PAPER.ink, glow: [[0.18, 'b3'], [0.45, '38']] })
