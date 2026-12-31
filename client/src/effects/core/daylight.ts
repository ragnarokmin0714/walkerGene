import { createPen, type Pen } from './pen'
import type { EffectFonts } from './types'

/** 白底、藍紫色字那一組特效共用的色票；背景要放淺色的紙 */
export const DAY = {
  ink: '#15154f',
  dim: '#5d629f',
  faint: '#a9afdb',
  line: '#dce0f3',
  violet: '#5a3fd8',
  blue: '#2f6be8',
  red: '#dc1f3c',
  green: '#1b9152',
  pink: '#e0157f',
  amber: '#d98304',
  teal: '#0d9297',
  card: '#ffffff',
} as const

export const createDayPen = (ctx: CanvasRenderingContext2D, fonts: EffectFonts): Pen =>
  createPen(ctx, { font: fonts.sans, size: 10, color: DAY.ink, weight: 600, glow: [[0.25, '88'], [0.6, '22']] })
