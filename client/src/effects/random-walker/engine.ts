import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen } from '../core/terminal'
import { drawChance, drawPath } from './panels'
import { createWalk } from './walk'
import type { Panel, RandomWalkerParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const GAP = 8
/** 比這個窄就改成上下排 */
const SIDE_BY_SIDE = 520
const BEAM_STEPS = 24

const layout = ({ width, height }: StageView): readonly [Panel, Panel] => {
  if (width < SIDE_BY_SIDE) {
    const top = (height - GAP) * 0.52

    return [
      { x: 0, y: 0, width, height: top },
      { x: 0, y: top + GAP, width, height: height - top - GAP },
    ]
  }

  const left = (width - GAP) * 0.57

  return [
    { x: 0, y: 0, width: left, height },
    { x: left + GAP, y: 0, width: width - left - GAP, height },
  ]
}

export default defineSketch<RandomWalkerParams>(({ ctx, env, initial, params }) => {
  let time = 0
  const pen = createTerminalPen(ctx, env.fonts)
  const walk = createWalk(createRandom(initial.seed ?? 9))

  /** 從鐘形的頂點連到機率曲線上的點，一顆光點沿線飛過去 */
  const drawBeam = ([ax, ay]: Point, [bx, by]: Point) => {
    const at = (t: number): Point => {
      const u = 1 - t

      return [
        u * u * ax + 2 * u * t * (ax + bx) / 2 + t * t * bx,
        u * u * ay + 2 * u * t * by + t * t * by,
      ]
    }
    const [x, y] = at(time * 0.9 % 1)

    pen.poly(Array.from({ length: BEAM_STEPS + 1 }, (_, i) => at(i / BEAM_STEPS)), 'rgba(226,220,150,.42)', 1.5)
    pen.glow(x, y, 7, '#ffffff', 0.8)
    pen.disc(x, y, 2.4, '#fff')
  }

  return {
    designWidth: chartWidth(840),
    // 停用動態時先走一段，畫面上才有路徑
    settle: 20,
    frame: (view, dt) => {
      const [path, chance] = params().panels ?? layout(view)
      const scene = { pen, walk, time: time += dt, text: params().text }

      walk.advance(dt, params().speed ?? 5)

      const tip = drawPath(scene, path)
      const target = drawChance(scene, chance)

      if (chance.x > path.x + path.width - 1) drawBeam(tip, target)
    },
  }
})
