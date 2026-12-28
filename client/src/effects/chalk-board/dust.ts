import { clamp, TAU } from '../core/math'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

const MOST = 160

/** 畫的時候往下掉的粉筆灰 */
export function createDust(ctx: CanvasRenderingContext2D, random: Random) {
  let specks: { x: number, y: number, speed: number, life: number, color: string }[] = []

  return {
    drop: ([x, y]: Point, color: string) => {
      if (specks.length >= MOST || random.next() > 0.16) return

      specks.push({ x: x + random.range(-3, 3), y, speed: random.range(20, 70), life: random.range(0.6, 1.5), color })
    },
    fall: (dt: number) => {
      specks = specks.filter(({ life }) => life > 0)
      for (const speck of specks) {
        speck.life -= dt
        speck.speed += 90 * dt
        speck.y += speck.speed * dt
        ctx.globalAlpha = clamp(speck.life)
        ctx.fillStyle = speck.color
        ctx.beginPath()
        ctx.arc(speck.x, speck.y, 0.9, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  }
}
