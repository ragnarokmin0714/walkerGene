import { mix, TAU } from '../core/math'
import type { FiberGroup } from './types'
import type { Vec3 } from '../core/earth'
import type { Random } from '../core/random'

/** 環的中心線半徑是 1，管子有多粗；越接近 1，中間的洞越小 */
export const TUBE = 0.85

/** 一根纖維切成幾段 */
const SEGMENTS = 16

/** 每個頂點：繞環的角度、繞管子的角度、離表面多遠、亂數、走到幾成、第幾組、是不是針 */
export const STRIDE = 7

/** 一根纖維：從哪裡開始、往兩個方向各繞多少、中間鼓起多少 */
export interface Fiber {
  u: number
  v: number
  alongU: number
  alongV: number
  bow: number
  group: number
  seed: number
}

export interface Pin {
  u: number
  v: number
  length: number
  group: number
  seed: number
}

/** 環面上的一點，lift 是離表面多遠；環的軸朝 z */
export const surface = (u: number, v: number, lift = 0): Vec3 => {
  const out = 1 + (TUBE + lift) * Math.cos(v)

  return [out * Math.cos(u), out * Math.sin(u), (TUBE + lift) * Math.sin(v)]
}

/** 纖維走到 k（0 到 1）時的兩個角度 */
export const along = ({ u, v, alongU, alongV, bow }: Fiber, k: number): readonly [number, number] => {
  const bend = bow * Math.sin(k * Math.PI)

  return [u + alongU * k + bend, v + alongV * k - bend * 0.6]
}

export function createFibers(random: Random, groups: readonly FiberGroup[]): Fiber[] {
  return groups.flatMap(({ fibers }, group) => Array.from({ length: fibers }, (): Fiber => {
    // 一半順著管子從洞口往外長，一半斜斜地繞，才會織成網
    const isRib = random.next() < 0.45
    const way = random.next() < 0.5 ? 1 : -1

    return {
      group,
      seed: random.next(),
      u: random.range(0, TAU),
      v: random.range(0, TAU),
      alongU: isRib ? random.range(-0.3, 0.3) : way * random.range(0.6, 2.4),
      alongV: isRib ? way * random.range(1, 2.8) : random.range(-1.9, 1.9),
      bow: random.gauss() * (isRib ? 0.07 : 0.22),
    }
  }))
}

export const createPins = (random: Random, groups: readonly FiberGroup[]): Pin[] =>
  groups.flatMap(({ pins }, group) => Array.from({ length: pins }, (): Pin => ({
    group,
    seed: random.next(),
    u: random.range(0, TAU),
    // 針只插在外側，不往洞裡長
    v: random.range(-1.5, 1.5),
    length: mix(0.05, 0.24, random.next() ** 1.8),
  })))

/** 每一段兩個頂點，直接用 gl.LINES 畫 */
export function lineVertices(fibers: readonly Fiber[], pins: readonly Pin[]): Float32Array {
  const vertices = new Float32Array((fibers.length * SEGMENTS + pins.length) * 2 * STRIDE)
  let at = 0
  const put = (...values: readonly number[]) => {
    vertices.set(values, at)
    at += STRIDE
  }

  for (const fiber of fibers) {
    for (let i = 0; i < SEGMENTS; i++) {
      for (const k of [i / SEGMENTS, (i + 1) / SEGMENTS]) put(...along(fiber, k), 0, fiber.seed, k, fiber.group, 0)
    }
  }

  for (const { u, v, length, group, seed } of pins) {
    for (const k of [0, 1]) put(u, v, length * k, seed, k, group, 1)
  }

  return vertices
}

/** 針頭 */
export const headVertices = (pins: readonly Pin[]): Float32Array =>
  Float32Array.from(pins.flatMap(({ u, v, length, group, seed }) => [u, v, length, seed, 1, group, 1]))

/** 把環面切成三角形；先畫這一層，後面的纖維才會被前面擋住 */
export function solidVertices(around: number, across: number): Float32Array {
  const vertices: number[] = []

  for (let i = 0; i < around; i++) {
    for (let j = 0; j < across; j++) {
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        vertices.push((i + a) / around * TAU, (j + b) / across * TAU)
      }
    }
  }

  return Float32Array.from(vertices)
}
