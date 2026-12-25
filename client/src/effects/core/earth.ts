import { TAU } from './math'

/** x 往東（經度 90 度）、y 往北、z 往經度 0 度；長度 1 是地球半徑 */
export type Vec3 = readonly [number, number, number]

/** 陸地的點陣，由北往南一列一列；每列的點數和緯度的餘弦成正比，疏密才會一致 */
export interface LandGrid {
  /** 第一列的緯度 */
  top: number
  /** 每列隔幾度 */
  step: number
  /** 赤道上一整圈有幾個點 */
  equator: number
  /** 每列一個十六進位字串，一位代表四個點，由西經 180 度往東 */
  rows: readonly string[]
}

/** 角度換成徑度 */
export const radians = (degrees: number): number => degrees / 360 * TAU

/** 經緯度（度）換成球面上的位置 */
export function ground(latitude: number, longitude: number): Vec3 {
  const [up, around] = [radians(latitude), radians(longitude)]

  return [Math.cos(up) * Math.sin(around), Math.sin(up), Math.cos(up) * Math.cos(around)]
}

/** 陸地上的每一個點 */
export function landPoints({ top, step, equator, rows }: LandGrid): Vec3[] {
  return rows.flatMap((row, line) => {
    const latitude = top - line * step
    const count = Math.round(equator * Math.cos(radians(latitude)))
    const points: Vec3[] = []

    for (let i = 0; i < count; i++) {
      if (parseInt(row[i >> 2], 16) >> (3 - i % 4) & 1) points.push(ground(latitude, ((i + 0.5) / count - 0.5) * 360))
    }

    return points
  })
}
