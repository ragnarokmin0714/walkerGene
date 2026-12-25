import type { Vec3 } from '../core/earth'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

export const WHITE = '#fff'

/** 每張圖畫在 100 × 100 的範圍裡，中心是 (0, 0) */
export type Figure = (pen: Pen, time: number, color: string) => void

/** 先繞直的軸轉 yaw，再往前後傾斜 pitch；x 往右、y 往下、z 朝向觀眾 */
export function rotate([x, y, z]: Vec3, yaw: number, pitch: number): Vec3 {
  const right = x * Math.cos(yaw) + z * Math.sin(yaw)
  const near = z * Math.cos(yaw) - x * Math.sin(yaw)

  return [right, y * Math.cos(pitch) - near * Math.sin(pitch), near * Math.cos(pitch) + y * Math.sin(pitch)]
}

/** 從 0 數到 count，每個數換成一個點 */
export const trace = (count: number, at: (i: number) => Point): Point[] =>
  Array.from({ length: count + 1 }, (_, i) => at(i))
