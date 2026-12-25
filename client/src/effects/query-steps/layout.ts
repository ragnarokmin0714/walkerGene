import type { Point } from '../core/types'

type Box = readonly [x: number, y: number, width: number, height: number]

interface Lines {
  /** 第一行的左上角，以及一行多高 */
  at: Point
  pitch: number
}

export interface Layout {
  design: readonly [width: number, height: number]
  panels: readonly Box[]
  code: Lines
  query: Lines
  /** 這一步在做什麼：左緣與基線；小標題與橫線只有寬的排法才放得下 */
  meaning: { at: Point, size: number, hasTitle: boolean }
  /** 結果那張小表：左緣與欄名下面那條線的高度，以及一列多高 */
  rows: { at: Point, pitch: number, hasNote: boolean }
}

export const PANEL_WIDTH = 260

const GAP = 7

/** 夠寬就左右並排，和原本的版面一樣 */
const WIDE: Layout = {
  design: [PANEL_WIDTH * 2 + GAP, 262],
  panels: [[0, 0, PANEL_WIDTH, 262], [PANEL_WIDTH + GAP, 0, PANEL_WIDTH, 262]],
  code: { at: [0, 9], pitch: 18.9 },
  query: { at: [PANEL_WIDTH + GAP, 10], pitch: 13.5 },
  meaning: { at: [0, 209], size: 16.5, hasTitle: true },
  rows: { at: [PANEL_WIDTH + GAP, 182], pitch: 17, hasNote: true },
}

/** 手機上改成上下疊，行距縮小、省掉兩行說明，整張才不會被縮得太小 */
const NARROW: Layout = {
  design: [PANEL_WIDTH, 366],
  panels: [[0, 0, PANEL_WIDTH, 150], [0, 150 + GAP, PANEL_WIDTH, 209]],
  code: { at: [0, 7], pitch: 13.5 },
  query: { at: [0, 163], pitch: 12 },
  meaning: { at: [0, 138], size: 14.5, hasTitle: false },
  rows: { at: [0, 312], pitch: 15, hasNote: false },
}
const WIDE_FROM = 480

export const layoutFor = (cssWidth: number): Layout => (cssWidth < WIDE_FROM ? NARROW : WIDE)
