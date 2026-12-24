import type { Point } from '../core/types'

export interface HeatFieldParams {
  seed?: number
  /** 橫的幾格、直的幾格 */
  grid?: readonly [columns: number, rows: number]
  /** 幾團熱源 */
  blobs?: number
  speed?: number
  /** 穿過熱區的線，座標以格為單位；沒給就依種子產生 */
  path?: readonly Point[]
}
