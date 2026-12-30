import { TAU } from '../core/math'

/** 由外到內八圈 */
export const RINGS = 8

export interface Ring {
  /** 缺口停在哪個角度；0 是正上方，順時針 */
  angle: number
  /** 缺口張開多大（弧度） */
  gap: number
  /** 這一圈有幾道刻度 */
  ticks: number
}

/** FNV-1a：差一個字，八圈的位置就全部不一樣 */
function hash(text: string, seed: number): number {
  let value = 2166136261 ^ Math.imul(seed + 1, 0x9E3779B1)

  for (const letter of text) value = Math.imul(value ^ (letter.codePointAt(0) ?? 0), 16777619)
  value = Math.imul(value ^ value >>> 15, 0x85EBCA6B)

  return (value ^ value >>> 13) >>> 0
}

/** 一組代號對應一種轉法；同一組代號永遠一樣 */
export const ringsOf = (code: string): Ring[] => Array.from({ length: RINGS }, (_, i) => {
  const value = hash(code, i)

  return {
    angle: (value & 1023) / 1024 * TAU,
    gap: 0.3 + (value >>> 10 & 255) / 255 * 0.34,
    ticks: 24 + (value >>> 18 & 7) * 12,
  }
})

/** 從現在的角度走最近的路到目標 */
export const nearest = (from: number, to: number): number => {
  const turn = ((to - from) % TAU + TAU * 1.5) % TAU - Math.PI

  return from + turn
}
