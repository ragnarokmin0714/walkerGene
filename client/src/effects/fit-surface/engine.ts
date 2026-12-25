import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createFit } from './model'
import { createSurface, drawDials } from './surface'
import type { FitSurfaceParams } from './types'

/** 平均差不到半個百分點就算貼合 */
const CLOSE = 0.5

export default defineSketch<FitSurfaceParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const { seed = 11, noise = 0.0018 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createFit(createRandom(seed), noise)
  const drawSurface = createSurface(pen)

  return {
    design: READOUT,
    frame: (view, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      time += step
      advance(step)
      drawSurface(model, view, step, time)
      pen.note(labels.surface, 4, 12)
      if (labels.error) {
        const [before, after] = labels.error

        pen.note(`${before} ${model.miss.toFixed(2)} ${after}`, 4, 147, { color: model.miss < CLOSE ? TONE.green : TONE.red })
      }
      drawDials(pen, model, labels.dials)
    },
  }
})
