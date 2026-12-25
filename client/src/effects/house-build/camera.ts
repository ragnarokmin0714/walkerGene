import { clamp, mix, smooth } from '../core/math'
import { planPen } from './script'
import type { Corner } from './data'

/** 4×4 矩陣，一欄一欄排 */
export type Matrix = Float32Array<ArrayBuffer>

export interface Lens {
  eye: Corner
  right: Corner
  up: Corner
  matrix: Matrix
}

/** 畫面的大小，以及相對於設計稿（寬 1280）放大幾倍 */
export interface Frame {
  width: number
  height: number
  zoom: number
}

/** 時間、看哪裡（x、y）、一英尺幾個像素 */
const PLAN_KEYS = [
  [0, 58, 10, 16], [0.7, 74, 18, 13], [1.5, 50, 21, 11.4], [2, 36, 18, 12.6], [2.6, 24, 21, 13.4],
  [3.3, 44, 21, 12], [4, 52, 19, 11], [4.8, 62, 20, 10.6], [5.4, 42, 22, 11.4], [6, 38, 17, 13],
  [6.5, 48, 11, 17], [7.1, 42, 15, 13.5], [7.8, 48, 20, 11.2], [8.4, 56, 20, 10.8], [8.9, 48, 23, 10.4],
  [9.5, 44, 21, 12], [10, 50, 20, 10.6], [10.6, 50, 19, 8.2], [11.4, 50, 20, 7], [12.3, 50, 20.4, 6.7],
  [12.8, 54, 21, 5.9], [13.25, 56, 6, 5], [13.6, 18, -112, 8.6], [14, 40, -121, 11], [14.4, 62, -121, 10],
  [14.75, 74, -82, 4.6], [15.3, 160, -50, 3], [16, 231.5, -30.5, 2.42], [16.2, 231.5, -30.5, 2.42],
].map(([time, x, y, scale]) => [time, x, y, Math.log2(scale)])

/** 畫面寬 1280 時的焦距（像素） */
const FOCAL = 1022

/** 時間、看哪裡（x、y、z）、離多遠、往哪轉、往下看幾度 */
const MODEL_KEYS = [
  [16, 231.5, -30.5, 0, FOCAL / 2.42, 0, 90], [16.45, 200, -26, 0, 400, 5, 76], [16.95, 96, -8, 0, 262, 15, 58],
  [17.6, 60, 10, 2, 180, 24, 45], [18.15, 92, 12, 3, 212, 26, 42], [18.7, 64, 14, 5, 172, 27, 39],
  [19.4, 56, 8, 6, 196, 24, 38], [19.95, 58, -36, 2, 268, 18, 40], [20.6, 58, -8, 7, 228, 18, 34],
  [21.05, 108, -14, 4, 300, 26, 39], [21.7, 62, -12, 5, 236, 30, 36], [22.4, 56, 8, 8, 232, 33, 33],
  [22.85, 98, -40, 2, 372, 24, 42], [23.35, 90, 4, 6, 290, 18, 36], [23.75, 232, 10, 2, 390, 13, 38],
  [24.2, 54, 16, 12, 182, 8, 32], [24.8, 50, 12, 14, 142, 4, 28], [25.4, 50, 8, 13.5, 122, 3, 23],
  [26.2, 50, 5, 13.6, 112, 1, 17], [27.2, 50.5, 2, 13.8, 104, -1.5, 12], [28.6, 51, 0, 14.2, 98, -1, 9],
  [30.1, 51, 0, 14.2, 95, 2, 8],
].map(([time, x, y, z, distance, ...turn]) => [time, x, y, z, Math.log2(distance), ...turn])

/** 沿著關鍵影格平滑前進；轉折的地方不會衝過頭再回來 */
function track(keys: readonly (readonly number[])[], time: number): number[] {
  const index = Math.min(keys.length - 2, Math.max(0, keys.findLastIndex(([start]) => time >= start)))
  const [a, b] = [keys[index], keys[index + 1]]
  const [before, after] = [keys[index - 1] ?? a, keys[index + 2] ?? b]
  const span = b[0] - a[0]
  const u = clamp((time - a[0]) / span)

  return a.slice(1).map((from, i) => {
    const at = i + 1
    const rise = b[at] - from
    const slope = (p: readonly number[], q: readonly number[]) => (q[0] - p[0] ? (q[at] - p[at]) / (q[0] - p[0]) * span : 0)
    const limited = (step: number, value: number) =>
      step * rise <= 0 ? 0 : clamp(value, -3 * Math.abs(rise), 3 * Math.abs(rise))
    const start = limited(from - before[at], slope(before, b))
    const end = limited(after[at] - b[at], slope(a, after))
    const [u2, u3] = [u * u, u * u * u]

    return from * (2 * u3 - 3 * u2 + 1) + start * (u3 - 2 * u2 + u) + b[at] * (3 * u2 - 2 * u3) + end * (u3 - u2)
  })
}

/** 游標前後三分之一秒的平均位置，鏡頭才不會跟著抖 */
function averagePen(time: number): [number, number] {
  const spots = Array.from({ length: 7 }, (_, i) => planPen(Math.max(0, time + (i - 3) * 0.11)).at)

  return [spots.reduce((sum, [x]) => sum + x, 0) / 7, spots.reduce((sum, [, y]) => sum + y, 0) / 7]
}

/** 畫圖時鏡頭看哪裡、放多大 */
export function planCamera(time: number) {
  const [x, y, scale] = track(PLAN_KEYS, time)

  if (time >= 2) return { x, y, scale: 2 ** scale }

  const [penX, penY] = averagePen(time)
  const follow = 0.8 * (1 - smooth(clamp((time - 1.1) / 0.8)))

  return { x: mix(x, penX, follow), y: mix(y, penY, follow), scale: 2 ** scale }
}

function multiply(a: Matrix, b: Matrix): Matrix {
  const result = new Float32Array(16)

  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      let sum = 0

      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k]
      result[column * 4 + row] = sum
    }
  }

  return result
}

const dot = (a: Corner, b: Corner): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** 從 eye 往 forward 看 */
const lookFrom = (eye: Corner, right: Corner, up: Corner, forward: Corner): Matrix => new Float32Array([
  right[0], up[0], -forward[0], 0,
  right[1], up[1], -forward[1], 0,
  right[2], up[2], -forward[2], 0,
  -dot(right, eye), -dot(up, eye), dot(forward, eye), 1,
])

const NEAR = 6
const FAR = 1800

/** 蓋房子時的鏡頭；turn 是觀眾另外拖了幾度 */
export function modelCamera(time: number, { width, height, zoom }: Frame, turn: { yaw: number, pitch: number }): Lens {
  const [x, y, z, distance, yaw, pitch] = track(MODEL_KEYS, time)
  const a = (yaw + turn.yaw) * Math.PI / 180
  const b = clamp(pitch + turn.pitch, 3, 90) * Math.PI / 180
  const far = 2 ** distance
  const forward: Corner = [-Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), -Math.sin(b)]
  const right: Corner = [Math.cos(a), Math.sin(a), 0]
  const up: Corner = [-Math.sin(a) * Math.sin(b), Math.cos(a) * Math.sin(b), Math.cos(b)]
  const eye: Corner = [x - forward[0] * far, y - forward[1] * far, z - forward[2] * far]
  const focal = FOCAL * zoom
  const lens = new Float32Array([
    2 * focal / width, 0, 0, 0,
    0, 2 * focal / height, 0, 0,
    0, 0, -(FAR + NEAR) / (FAR - NEAR), -1,
    0, 0, -2 * FAR * NEAR / (FAR - NEAR), 0,
  ])

  return { eye, right, up, matrix: multiply(lens, lookFrom(eye, right, up, forward)) }
}

/** 空間中的一點在畫面的哪裡；在鏡頭後面時沒有答案 */
export function project({ matrix: m }: Lens, [x, y, z]: Corner, { width, height }: Frame): [number, number] | null {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15]

  if (w < 1) return null

  return [
    (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * width / 2,
    (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * height / 2,
  ]
}

/** 往太陽的方向 */
export const SUN: Corner = (() => {
  const length = Math.hypot(-0.42, -0.62, 0.78)

  return [-0.42 / length, -0.62 / length, 0.78 / length]
})()

/** 從太陽看著房子正中央，算陰影用 */
export const SUN_VIEW: Matrix = (() => {
  const middle: Corner = [50, 20, 14]
  const forward: Corner = [-SUN[0], -SUN[1], -SUN[2]]
  const flat = Math.hypot(forward[1], forward[0])
  const right: Corner = [forward[1] / flat, -forward[0] / flat, 0]
  const up: Corner = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ]
  const eye: Corner = [middle[0] - forward[0] * 90, middle[1] - forward[1] * 90, middle[2] - forward[2] * 90]
  const lens = new Float32Array([1 / 68, 0, 0, 0, 0, 1 / 52, 0, 0, 0, 0, -1 / 90, 0, 0, 0, -1, 1])

  return multiply(lens, lookFrom(eye, right, up, forward))
})()
