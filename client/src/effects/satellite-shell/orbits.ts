import { radians, type Vec3 } from '../core/earth'
import { TAU } from '../core/math'
import type { Shell } from './shells'

/** 每一格要算好幾千個位置，結果寫進現成的陣列，不必一直建立新的 */
export type Place = [number, number, number]

export interface Satellite {
  /** 離地心幾倍地球半徑 */
  radius: number
  /** 每秒走幾徑度 */
  pace: number
  /** 軌道面轉到哪個方向、在軌道上從哪裡出發 */
  node: number
  phase: number
  cos: number
  sin: number
}

/** 地球半徑（公里） */
const EARTH = 6371
/** 地球的重力常數（立方公里／秒平方） */
const GRAVITY = 398600.4418
/** 地球自轉，每秒幾徑度 */
const ROTATION = 7.2921159e-5

/** 離地 altitude 公里的衛星繞一圈要幾秒：克卜勒第三定律 */
export const period = (altitude: number): number => TAU * Math.sqrt((EARTH + altitude) ** 3 / GRAVITY)

/** 把一群衛星平均排進每個軌道面；相鄰的面錯開一點，才不會排成直線 */
export function launch({ planes, perPlane, altitude, inclination, half }: Shell, order: number): Satellite[] {
  const incline = radians(inclination)

  return Array.from({ length: planes * perPlane }, (_, i) => {
    const plane = Math.floor(i / perPlane)

    return {
      radius: 1 + altitude / EARTH,
      pace: TAU / period(altitude),
      node: (half ? TAU / 2 : TAU) * plane / planes + order,
      phase: TAU * (i % perPlane / perPlane + plane * 17 / (planes * perPlane)) + order * 2,
      cos: Math.cos(incline),
      sin: Math.sin(incline),
    }
  })
}

/** 第 time 秒的位置；座標跟著地球一起轉 */
export function locate({ radius, pace, node, phase, cos, sin }: Satellite, time: number, out: Place): Place {
  const along = phase + pace * time
  const turned = node - ROTATION * time
  const [ahead, up] = [Math.cos(along), Math.sin(along)]
  const [cosNode, sinNode] = [Math.cos(turned), Math.sin(turned)]

  out[0] = (sinNode * ahead + cosNode * up * cos) * radius
  out[1] = up * sin * radius
  out[2] = (cosNode * ahead - sinNode * up * cos) * radius

  return out
}

/** 從地面上的 site 看過去，衛星在地平線上幾徑度 */
export function elevation(site: Vec3, [x, y, z]: Vec3): number {
  const away: Vec3 = [x - site[0], y - site[1], z - site[2]]

  return Math.asin((away[0] * site[0] + away[1] * site[1] + away[2] * site[2]) / Math.hypot(...away))
}

export interface View {
  cosTurn: number
  sinTurn: number
  cosTilt: number
  sinTilt: number
}

/** 從某個經度的正上方看過去，再往北抬高幾度 */
export const lookFrom = (longitude: number, tilt: number): View => ({
  cosTurn: Math.cos(radians(longitude)),
  sinTurn: Math.sin(radians(longitude)),
  cosTilt: Math.cos(radians(tilt)),
  sinTilt: Math.sin(radians(tilt)),
})

/** 換成鏡頭的座標：x 往右、y 往上、z 朝向觀眾 */
export function project([x, y, z]: Vec3, { cosTurn, sinTurn, cosTilt, sinTilt }: View, out: Place): Place {
  const near = z * cosTurn + x * sinTurn

  out[0] = x * cosTurn - z * sinTurn
  out[1] = y * cosTilt - near * sinTilt
  out[2] = y * sinTilt + near * cosTilt

  return out
}
