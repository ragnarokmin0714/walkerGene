import { clamp, mix, smooth, TAU } from '../core/math'
import { facing, type Vec3 } from './geometry'
import type { Random } from '../core/random'

/** [俯仰, 偏航, 滾轉, 縮放] */
type Attitude = readonly [number, number, number, number]

const TRAVEL_SECONDS = 0.75
const MAX_PITCH = 1.25

/** 取離目前角度最近的那一圈，避免球多轉一整圈才到位 */
const nearestTurn = (target: number, current: number) =>
  target + Math.round((current - target) / TAU) * TAU

/**
 * 球的姿態：平常緩慢漂移，每隔一兩秒轉到新的角度；
 * 有指定焦點時轉過去並停住，拖曳時直接跟著手指。
 */
export function createCamera(random: Random) {
  const now = { pitch: -0.3, yaw: 0, roll: -0.3, zoom: 1 }
  let from: Attitude = [0, 0, 0, 1]
  let to: Attitude = [0, 0, 0, 1]
  let progress = 1
  let wait = 1.6
  let held = false

  const travel = (target: Attitude) => {
    from = [now.pitch, now.yaw, now.roll, now.zoom]
    to = target
    progress = 0
  }

  const settle = () => {
    [now.pitch, now.yaw, now.roll, now.zoom] = to
    progress = 1
  }

  const drift = (dt: number, time: number) => {
    now.yaw += dt * 0.16
    now.pitch += dt * 0.025 * Math.sin(time * 0.7)
    wait -= dt
    if (wait >= 0) return

    wait = random.range(1.3, 2.4)
    travel([
      random.range(-0.75, 0.75),
      now.yaw + random.range(0.7, 1.9),
      random.range(-0.7, 0.7),
      random.range(0.9, 1.08),
    ])
  }

  return {
    now,
    step(dt: number, time: number) {
      if (progress >= 1) {
        if (!held) drift(dt, time)

        return
      }

      progress = Math.min(1, progress + dt / TRAVEL_SECONDS)

      const k = smooth(progress)

      now.pitch = mix(from[0], to[0], k)
      now.yaw = mix(from[1], to[1], k)
      now.roll = mix(from[2], to[2], k)
      now.zoom = mix(from[3], to[3], k) + 0.1 * Math.sin(Math.PI * progress)
    },
    /** 轉到某個節點的正面並停住；instant 用在停用動態時 */
    focus(target: Vec3, instant: boolean) {
      const { pitch, yaw } = facing(target)

      held = true
      travel([pitch, nearestTurn(yaw, now.yaw), 0, 1.06])
      if (instant) settle()
    },
    release() {
      held = false
      wait = 1.4
    },
    drag(dx: number, dy: number) {
      progress = 1
      wait = 2.6
      now.yaw += dx
      now.pitch = clamp(now.pitch + dy, -MAX_PITCH, MAX_PITCH)
    },
  }
}

export type Camera = ReturnType<typeof createCamera>
