import { ease, TAU } from '../core/math'
import type { Vec3 } from '../core/earth'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

const GLOBE = { x: 200, y: 234, radius: 154 }
/** 球轉到下一顆星花多久 */
const FACE = 0.4
/** 經線掃過一圈幾秒 */
const SWEEP = 9
const DUST = 240

/** 會轉的球：把球面上的位置換成畫面上的位置，以及畫出球和掃過的經線 */
export function createGlobe(pen: Pen, random: Random) {
  const { ctx } = pen
  const { x: centerX, y: centerY, radius } = GLOBE
  const view = { yaw: 0, pitch: 0 }
  const dust = Array.from({ length: DUST }, (): Vec3 => {
    const [y, turn] = [random.range(-1, 1), random.range(0, TAU)]
    const flat = Math.sqrt(1 - y * y)

    return [Math.sin(turn) * flat, y, Math.cos(turn) * flat]
  })

  /** 轉到讓 place 面向觀眾，稍微偏左上，並且輕輕晃動 */
  const face = ([x, y, z]: Vec3, time: number, dt: number, isNow: boolean) => {
    const [yaw, pitch] = [-Math.atan2(x, z) - 0.25 + 0.08 * Math.sin(time * 0.5), Math.asin(y) - 0.12]
    const apart = ((yaw - view.yaw) % TAU + TAU * 1.5) % TAU - Math.PI

    view.yaw = isNow ? yaw : ease(view.yaw, view.yaw + apart, dt, FACE)
    view.pitch = isNow ? pitch : ease(view.pitch, pitch, dt, FACE)
  }

  /** z 大於 0 是正面 */
  const project = ([x, y, z]: Vec3): { at: Point, z: number } => {
    const [cosY, sinY, cosP, sinP] = [Math.cos(view.yaw), Math.sin(view.yaw), Math.cos(view.pitch), Math.sin(view.pitch)]
    const [turnedX, turnedZ] = [x * cosY + z * sinY, -x * sinY + z * cosY]

    return {
      at: [centerX + turnedX * radius, centerY - (y * cosP - turnedZ * sinP) * radius],
      z: y * sinP + turnedZ * cosP,
    }
  }

  const draw = (time: number) => {
    const across = Math.cos(time / SWEEP * TAU)
    const meridian = () => {
      ctx.beginPath()
      ctx.ellipse(centerX, centerY, Math.abs(across) * radius, radius, 0, -Math.PI / 2, Math.PI / 2, across > 0)
    }

    pen.glow(centerX, centerY, radius * 1.3, '#18335a', 0.55)
    pen.disc(centerX, centerY, radius, 'rgba(6,12,22,.72)')
    ctx.fillStyle = 'rgba(150,185,235,.5)'

    for (const place of dust) {
      const { at, z } = project(place)

      ctx.globalAlpha = z > 0 ? 0.35 + 0.5 * z : 0.12
      ctx.fillRect(at[0], at[1], 1.2, 1.2)
    }

    // 經線轉到背面時變淡
    ctx.globalAlpha = Math.sin(time / SWEEP * TAU) > 0 ? 1 : 0.25
    meridian()
    ctx.arc(centerX, centerY, radius, Math.PI / 2, -Math.PI / 2)
    ctx.fillStyle = 'rgba(96,140,210,.13)'
    ctx.fill()
    meridian()
    ctx.strokeStyle = 'rgba(190,212,245,.8)'
    ctx.lineWidth = 1.8
    ctx.stroke()
    ctx.globalAlpha = 1
    pen.ring(centerX, centerY, radius, 'rgba(150,180,225,.5)', 1.2)
  }

  return { face, project, draw }
}
