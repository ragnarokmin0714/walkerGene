import { clamp, smooth } from '../core/math'
import { COAL } from './place'
import type { Branch } from './tree'
import type { Random } from '../core/random'

const COUNT = 9
/** 飛走之後幾秒回來；飛一趟幾秒 */
const [AWAY, FLIGHT] = [9, 2.6]

/** 停在枝頭的鳥，樹一搖就飛走，過一陣子再飛回來 */
export function createBirds(random: Random, branches: readonly Branch[]) {
  const perches = branches.filter(({ level }) => level === 5 || level === 6)
  const birds = Array.from({ length: COUNT }, () => ({
    perch: random.pick(perches),
    size: random.range(6.5, 9),
    facing: random.pick([-1, 1]),
    late: random.range(0, 0.7),
    /** 飛走的方向和距離 */
    away: [random.range(-520, 340), random.range(-560, -380)] as const,
    beat: random.range(15, 21),
  }))
  let since = Infinity

  return {
    startle: () => {
      if (since > AWAY + FLIGHT + 1) since = 0
    },
    step: (dt: number) => {
      since += dt
    },
    paint: (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = COAL
      for (const { perch, size, facing, late, away, beat } of birds) {
        const out = clamp((since - late) / FLIGHT)
        const back = clamp((since - late - AWAY) / FLIGHT)
        const gone = since === Infinity || back === 1 ? 0 : back > 0 ? 1 - smooth(back) : out * (0.35 + 0.65 * out)

        ctx.save()
        ctx.translate(perch.end[0] + away[0] * gone, perch.end[1] + away[1] * gone - Math.sin(gone * Math.PI) * 30)
        ctx.scale(facing * size, size)
        ctx.beginPath()
        ctx.ellipse(0, -0.5, 0.85, 0.42, gone ? 0 : -0.5, 0, Math.PI * 2)
        ctx.ellipse(0.68, -0.92, 0.32, 0.3, 0, 0, Math.PI * 2)
        ctx.moveTo(0.92, -1.02)
        ctx.lineTo(1.28, -0.88)
        ctx.lineTo(0.92, -0.78)
        ctx.moveTo(-0.6, -0.5)
        ctx.lineTo(-1.6, gone ? -0.5 : 0.1)
        ctx.lineTo(-0.6, -0.1)
        if (gone) {
          const flap = Math.sin(since * beat) * 1.7

          ctx.moveTo(0.35, -0.6)
          ctx.quadraticCurveTo(0, -0.9 - flap, -0.9, -0.7 - flap * 1.25)
          ctx.quadraticCurveTo(-0.3, -0.5 - flap * 0.5, -0.45, -0.4)
        }
        ctx.fill()
        ctx.restore()
      }
    },
  }
}
