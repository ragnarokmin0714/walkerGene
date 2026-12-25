import { mix, TAU } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import type { CompassStarParams } from './types'

const DESIGN = [82, 80] as const
/** 兩個尖角之間凹進去的地方離中心多遠 */
const NOTCH = 9.5

type Shade = readonly [number, number, number]
/** 後面金色、前面銀色；各是尖角的長度與暗面、亮面的顏色 */
const LAYERS: readonly { length: number, dark: Shade, light: Shade }[] = [
  { length: 29, dark: [140, 95, 30], light: [255, 205, 120] },
  { length: 37, dark: [95, 98, 115], light: [250, 250, 255] },
]

export default defineSketch<CompassStarParams>(({ ctx, env, params }) => {
  const pen = createPen(ctx, { font: env.fonts.mono, size: 9, color: '#fff', glow: [[0.18, 'b3'], [0.45, '38']] })
  let time = 0

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { points = 4, speed = 1 } = params()
      const half = TAU / points / 2

      time += dt * speed

      const breath = 1 + 0.02 * Math.sin(time * 2)

      ctx.save()
      ctx.translate(DESIGN[0] / 2, DESIGN[1] / 2)
      ctx.scale(breath, breath)

      LAYERS.forEach(({ length, dark, light }, layer) => {
        for (let i = 0; i < points; i++) {
          const angle = i * half * 2 + (layer ? 0 : half)

          for (const side of [-half, half]) {
            const facing = 0.5 + 0.5 * Math.cos(angle + side - time * 0.8 - 1)
            const [red, green, blue] = dark.map((value, channel) => mix(value, light[channel], facing))

            pen.area([
              [0, 0],
              [Math.cos(angle) * length, Math.sin(angle) * length],
              [Math.cos(angle + side) * NOTCH, Math.sin(angle + side) * NOTCH],
            ], `rgb(${red},${green},${blue})`)
          }
        }
      })

      ctx.restore()
    },
  }
})
