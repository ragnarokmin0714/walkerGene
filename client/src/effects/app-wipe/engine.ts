import { clamp, smooth } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { defineSketch } from '../core/sketch'
import { APPS, SIZE } from './apps'
import type { AppWipeParams } from './types'

const [WIDTH, HEIGHT] = SIZE
/** 每個小程式演幾秒，前面幾成的時間用來掃換 */
const STAY = 5
const WIPE = 0.12
/** 掃換到一半才開始演，演完停一下再換下一個 */
const LEAD = 0.06
const PACE = 1.15

export default defineSketch<AppWipeParams>(({ ctx, env, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  let time = 0
  let current = 0
  let progress = 0

  return {
    design: SIZE,
    frame: (_, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step
      progress += step / STAY

      if (progress > 1) {
        progress = 0
        current = (current + 1) % APPS.length
      }

      const edge = WIDTH * smooth(clamp(progress / WIPE))
      const knob = Math.min(WIDTH - 9, edge)

      pen.clip([0, 0, edge, HEIGHT], () => APPS[current](pen, clamp((progress - LEAD) * PACE, 0.001, 0.999), time))

      if (edge < WIDTH) {
        const previous = APPS[(current + APPS.length - 1) % APPS.length]

        pen.clip([edge, 0, WIDTH - edge, HEIGHT], () => previous(pen, 0.999, time))
      }

      pen.line([knob, 0], [knob, HEIGHT], PAPER.ink, 2)
      pen.disc(knob, 124, 6.5, PAPER.sheet)
      pen.ring(knob, 124, 6.5, PAPER.ink, 2)
    },
  }
})
