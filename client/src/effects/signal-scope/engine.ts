import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createBearing } from './bearing'
import { createHunt } from './hunt'
import { createLcd, drawBorders, drawPanel, drawTitle, layout, WHITE } from './panes'
import { createSweep } from './sweep'
import { createWave } from './wave'
import type { SignalScopeParams } from './types'

const DESIGN_HEIGHT = 240

export default defineSketch<SignalScopeParams>(({ ctx, env, initial, params }) => {
  const { seed = 3 } = initial
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 9, color: WHITE, glow: [[0.3, '99'], [0.6, '2c']],
  })
  const advance = createHunt(seed)
  const drawSweep = createSweep(pen)
  const drawWave = createWave(pen, createRandom(seed + 1))
  const drawBearing = createBearing(pen)
  const drawLcd = createLcd(ctx)

  return {
    designWidth: (width, height) => height ? DESIGN_HEIGHT * width / height : width,
    // 停用動態時停在剛鎖定的樣子
    settle: 7,
    frame: ({ width, height, ratio }, dt) => {
      const { speed = 1, titles } = params()
      const step = dt * speed
      const hunt = advance(step)
      const panes = layout(width, height)

      drawPanel(pen, width, height)
      drawSweep(drawTitle(pen, panes.sweep, titles?.sweep), hunt, step)
      drawWave(drawTitle(pen, panes.wave, titles?.wave), hunt, step)
      drawBearing(drawTitle(pen, panes.bearing, titles?.bearing), hunt, step)
      drawBorders(pen, width, height, panes)
      drawLcd(ratio)
    },
  }
})
