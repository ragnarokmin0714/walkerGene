import { createPen, type Pen } from './pen'
import type { EffectFonts } from './types'

/** 市場桌那一組特效共用的色票，偏暖的一組 */
export const WARM = {
  amber: '#ffc24a',
  orange: '#ff8c2e',
  green: '#3ddc7f',
  red: '#ff4d5e',
  cyan: '#5fd3e6',
  text: '#f6f0e8',
  dim: '#8f857a',
  faint: '#5f564d',
  grid: '#221a13',
} as const

/** 同一組，偏冷的那一半 */
export const COOL = {
  gold: '#f2cd5c',
  blue: '#7fb2f0',
  teal: '#4fd0cc',
  green: '#45d08a',
  red: '#ff5f56',
  text: '#eef3f4',
  dim: '#8a979b',
  line: '#1f2a2d',
  /** 連接方塊的線 */
  link: '#2f8583',
} as const

export const createDeskPen = (ctx: CanvasRenderingContext2D, fonts: EffectFonts, color: string): Pen =>
  createPen(ctx, { font: fonts.mono, size: 9.4, color, weight: 600, glow: [[0.18, 'b3'], [0.45, '38']] })

/** 一定帶正負號的百分比 */
export const signedPercent = (value: number, digits = 1): string =>
  `${value < 0 ? '-' : '+'}${Math.abs(value).toFixed(digits)}%`

/** 每隔 every 秒換下一個，頭尾相接；time 是經過的秒數 */
export const turnOf = (time: number, every: number, count: number): number => Math.floor(time / every) % count
