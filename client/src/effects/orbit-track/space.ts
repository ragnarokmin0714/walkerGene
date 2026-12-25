import { TAU } from '../core/math'
import { LAND_EQUATOR, LAND_ROWS, LAND_STEP, LAND_TOP } from './land'
import type { Random } from '../core/random'

/** x 往右、y 往上、z 朝向觀眾；地球半徑是 1 */
export type Vec3 = readonly [number, number, number]

/** 地軸往觀眾傾斜，看得到北極 */
const TILT = 0.42
const [TILT_COS, TILT_SIN] = [Math.cos(TILT), Math.sin(TILT)]

export const tilt = ([x, y, z]: Vec3): Vec3 =>
  [x, y * TILT_COS - z * TILT_SIN, y * TILT_SIN + z * TILT_COS]

/** 地球往東轉；angle 是轉過的徑度 */
export const spin = ([x, y, z]: Vec3, angle: number): Vec3 => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]

  return [x * cos + z * sin, y, z * cos - x * sin]
}

export const distance = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** 陸地上的每一個點 */
export function landPoints(): Vec3[] {
  return LAND_ROWS.flatMap((row, line) => {
    const latitude = (LAND_TOP - line * LAND_STEP) / 360 * TAU
    const count = Math.round(LAND_EQUATOR * Math.cos(latitude))
    const points: Vec3[] = []

    for (let i = 0; i < count; i++) {
      if (!(parseInt(row[i >> 2], 16) >> (3 - i % 4) & 1)) continue

      const longitude = ((i + 0.5) / count - 0.5) * TAU

      points.push([
        Math.cos(latitude) * Math.sin(longitude), Math.sin(latitude), Math.cos(latitude) * Math.cos(longitude),
      ])
    }

    return points
  })
}

/** 還沒轉動時的座標換成經緯度的寫法，例如 N 48.2 E 016.4 */
export function coordinates([x, y, z]: Vec3): string {
  const latitude = Math.asin(y) / TAU * 360
  const longitude = Math.atan2(x, z) / TAU * 360
  const part = (value: number, digits: number) => Math.abs(value).toFixed(1).padStart(digits, '0')

  return `${latitude < 0 ? 'S' : 'N'} ${part(latitude, 4)} ${longitude < 0 ? 'W' : 'E'} ${part(longitude, 5)}`
}

export interface Orbit {
  /** 軌道上從 angle 徑度開始的位置 */
  at: (angle: number) => Vec3
  /** 衛星一開始的位置與每秒走幾徑度 */
  start: number
  pace: number
}

const RADIUS = 1.74
/** 每條軌道的傾角；大小交錯，線才不會擠在一起 */
const TILTS = [1.5, 0.95, 2.2, 0.5, 1.25, 1.9, 0.72, 1.7, 2.45]

export function createOrbits(random: Random, count: number): Orbit[] {
  return Array.from({ length: count }, (_, i) => {
    const incline = TILTS[i % TILTS.length]
    const node = i / count * Math.PI + random.range(-0.14, 0.14)
    const [cosN, sinN] = [Math.cos(node), Math.sin(node)]
    const [cosI, sinI] = [Math.cos(incline), Math.sin(incline)]

    return {
      start: random.range(0, TAU),
      pace: random.range(0.26, 0.38),
      at: (angle) => {
        const [along, up] = [Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS]

        return tilt([along * cosN - up * cosI * sinN, up * sinI, along * sinN + up * cosI * cosN])
      },
    }
  })
}
