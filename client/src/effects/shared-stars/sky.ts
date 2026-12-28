import { TAU } from '../core/math'
import type { Star } from './types'
import type { Vec3 } from '../core/earth'
import type { Random } from '../core/random'

/** 小點離自己的星星幾徑度 */
const NEAR = [0.2, 0.33] as const

/** 一顆小點：屬於哪顆星、叫什麼名字、在球面上的哪裡 */
interface Part {
  star: number
  name: string
  at: Vec3
}

interface Link {
  /** 兩端的小點是第幾個 */
  from: number
  to: number
}

const scale = ([x, y, z]: Vec3, k: number): Vec3 => [x * k, y * k, z * k]
const add = ([a, b, c]: Vec3, [x, y, z]: Vec3): Vec3 => [a + x, b + y, c + z]
const dot = ([a, b, c]: Vec3, [x, y, z]: Vec3): number => a * x + b * y + c * z

/** 從球面上的一點往 angle 方向走 far 徑度 */
function step(at: Vec3, angle: number, far: number): Vec3 {
  const flat = Math.hypot(at[0], at[2]) || 1
  const east: Vec3 = [at[2] / flat, 0, -at[0] / flat]
  const north: Vec3 = [-at[1] * at[0] / flat, flat, -at[1] * at[2] / flat]
  const aside = add(scale(east, Math.cos(angle)), scale(north, Math.sin(angle)))

  return add(scale(at, Math.cos(far)), scale(aside, Math.sin(far)))
}

/** 沿著球面從 a 走到 b，中間稍微離開球面 */
export function arc(a: Vec3, b: Vec3, k: number): Vec3 {
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(a, b)))) || 1e-6
  const sin = Math.sin(angle) || 1e-6
  const lift = 1 + 0.035 * Math.sin(k * Math.PI) * angle

  return scale(add(scale(a, Math.sin((1 - k) * angle) / sin), scale(b, Math.sin(k * angle) / sin)), lift)
}

/** 有幾顆星星在用這個名字 */
export const usersOf = (stars: readonly Star[], name: string): number =>
  stars.filter(({ parts }) => parts.includes(name)).length

/** 把星星平均撒在球上，小點圍在旁邊；同名的小點兩兩相連 */
export function createSky(random: Random, stars: readonly Star[]) {
  const places = stars.map((_, i): Vec3 => {
    // 螺旋往下繞，每顆星離鄰居差不多遠；上下兩端不放，免得轉不到正面
    const y = 0.62 - 1.24 * (i + 0.5) / stars.length
    const turn = i * 2.39996 + random.range(-0.15, 0.15)
    const flat = Math.sqrt(1 - y * y)

    return [Math.sin(turn) * flat, y, Math.cos(turn) * flat]
  })
  const parts = stars.flatMap(({ parts: names }, star) => {
    const from = random.range(0, TAU)

    return names.map((name, i): Part => ({
      star, name, at: step(places[star], from + TAU * i / names.length, i % 2 ? NEAR[1] : NEAR[0]),
    }))
  })
  const links = parts.flatMap(({ name }, from): Link[] =>
    parts.flatMap((other, to) => (to > from && other.name === name ? { from, to } : [])))

  return { places, parts, links }
}
