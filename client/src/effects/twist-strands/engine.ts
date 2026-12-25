import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import type { TwistStrandsParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [138, 46] as const
const STEPS = 49
const SPAN = { x: 5, width: 128 }
const MIDDLE = 23

export default defineSketch<TwistStrandsParams>(({ ctx, env, params }) => {
  const pen = createPen(ctx, { font: env.fonts.mono, size: 9, color: '#fff', glow: [[0.18, 'b3'], [0.45, '38']] })
  let time = 0

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { strands = 12, speed = 1 } = params()

      time += dt * speed

      for (let j = 0; j < strands; j++) {
        // 最上面是 -1、最下面是 1；擰過去之後上下對調
        const place = j / (strands - 1) * 2 - 1
        const points = Array.from({ length: STEPS + 1 }, (_, i): Point => {
          const u = i / STEPS
          const twist = 15 * Math.sin(u * 17 + time * 1.6) * (0.6 + 0.4 * Math.sin(u * 5 + time))

          return [SPAN.x + u * SPAN.width, MIDDLE + twist * place + 4 * Math.sin(u * 4 + time)]
        })

        // 最外面兩條是輪廓，畫亮一點
        pen.poly(points, `rgba(240,245,255,${Math.abs(place) === 1 ? 0.9 : 0.3})`, 0.9)
      }
    },
  }
})
