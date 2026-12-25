import { TAU } from '../core/math'
import type { Vec3 } from '../core/earth'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 顏色與出現的比重 */
const TINTS = [
  ['#fff4e2', 5], ['#cfe6f5', 3], ['#ffcf8a', 3], ['#ff8a45', 2.4], ['#3fa4ff', 3], ['#22d9b4', 2.6], ['#ff5530', 1.6], ['#8f6bff', 2],
] as const
const TINT_TOTAL = TINTS.reduce((sum, [, weight]) => sum + weight, 0)
/** 有這麼多比例的線貼近中心，轉得比較快 */
const CORE = 0.42
/** 每隔幾條線，開頭多一團光 */
const COMET_EVERY = 7

/** 一條線：頭在前面飛，後面拖著走過的路 */
export interface Curve {
  radius: number
  /** 每秒走幾徑度；負的是反方向 */
  pace: number
  /** 左右與上下各自從哪裡開始擺動 */
  phase: Point
  /** 整條線傾斜的角度 */
  lean: number
  roll: number
  /** 上下擺動的次數是繞圈的幾倍 */
  sway: number
  /** 尾巴有幾徑度長 */
  length: number
  color: string
  isComet: boolean
}

function pickTint(random: Random): string {
  let left = random.next() * TINT_TOTAL

  for (const [color, weight] of TINTS) {
    left -= weight
    if (left < 0) return color
  }

  return '#ffffff'
}

export function createCurves(random: Random, count: number): Curve[] {
  return Array.from({ length: count }, (_, i) => {
    const isCore = i < count * CORE

    return {
      radius: isCore ? random.range(0.12, 0.5) : random.range(0.5, 1.02),
      pace: random.range(0.16, 0.5) * (random.next() < 0.5 ? -1 : 1) * (isCore ? 1.5 : 1),
      phase: [random.range(0, TAU), random.range(0, TAU)],
      lean: random.range(-1.5, 1.5),
      roll: random.range(-1.5, 1.5),
      sway: random.pick([1, 1, 1, 2, 1.5]),
      length: random.range(1.4, 5),
      color: pickTint(random),
      isComet: i % COMET_EVERY === 0,
    }
  })
}

function turn([x, y, z]: Vec3, lean: number, roll: number): Vec3 {
  const up = y * Math.cos(lean) - z * Math.sin(lean)
  const near = y * Math.sin(lean) + z * Math.cos(lean)

  return [x * Math.cos(roll) + near * Math.sin(roll), up, near * Math.cos(roll) - x * Math.sin(roll)]
}

/** 線上的一點：back 是 0 時是頭，1 時是尾巴的末端。著色器裡用的是同一組公式 */
export function pointOn({ radius, pace, phase, lean, roll, sway, length }: Curve, time: number, back: number): Vec3 {
  const s = time * pace - back * length * Math.sign(pace)
  const [p, q] = phase
  const point: Vec3 = [
    Math.cos(s + p) * radius + 0.2 * radius * Math.sin(s * 2.3 + q),
    Math.sin(s * sway + q) * 0.8 * radius + 0.2 * radius * Math.cos(s * 1.7 + p),
    Math.sin(s + p) * 0.9 * radius,
  ]

  return turn(turn(point, lean, roll), 0.25 * Math.sin(time * 0.11), time * 0.07)
}
