import { clamp, mix } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import type { GhostPathsParams } from './types'
import type { StageView } from '../core/stage'
import type { Point } from '../core/types'

const STEPS = 180
const STEP_SECONDS = 0.11
/** 走完之後停幾秒再重來 */
const HOLD_SECONDS = 4
const GHOST_STEPS = 90
const DESIGN = { width: 648, height: 176 }
const EDGE = 8
/** 四條亮線：顏色、線寬與各自往哪邊偏 */
const WALKERS = [
  { color: '#ffffff', width: 1.8, drift: 0 },
  { color: '#6f86ff', width: 1.8, drift: -0.32 },
  { color: '#a79bff', width: 1.8, drift: 0.1 },
  { color: '#56e4ea', width: 2.4, drift: 0.22 },
] as const
/** 三條虛線門檻：設計稿上的高度與顏色 */
const LEVELS = [[70, '#fff'], [96, '#e0a0ff'], [116, '#f3ec4b']] as const
const ZERO = 76
const FLOOR = 114

export default defineSketch<GhostPathsParams>(({ ctx, env, initial, params }) => {
  let wait = 0
  let hold = HOLD_SECONDS
  const { seed = 9, ghosts: ghostCount = 26, walkers = 4 } = initial
  const random = createRandom(seed)
  const ghosts = Array.from({ length: ghostCount }, (_, i) => {
    const path = [0]

    for (let k = 0; k < GHOST_STEPS; k++) path.push(path[k] + random.gauss() * 4 + (i % 2 ? 0.35 : -0.45))

    return path
  })
  const active = WALKERS.slice(0, walkers)
  let paths = active.map(() => [0])
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 10, color: '#8792a6', glow: [[0.3, 'a0'], [0.6, '30']],
  })

  const advance = () => {
    paths.forEach((path, i) => {
      if (path.length < STEPS) {
        path.push(clamp(path[path.length - 1] * 0.985 + random.gauss() * 3.4 + active[i].drift, -70, 60))
      }
    })
  }

  const run = (dt: number) => {
    for (wait -= dt; wait < 0; wait += STEP_SECONDS) advance()
    if (paths.every((path) => path.length < STEPS)) return

    hold -= dt
    if (hold > 0) return

    hold = HOLD_SECONDS
    paths = active.map(() => [0])
  }

  const draw = ({ width, height }: StageView) => {
    const k = (height - EDGE * 2) / (DESIGN.height - EDGE * 2)
    const [x0, x1, y0, y1] = [EDGE, width - EDGE, EDGE, height - EDGE]
    const toX = (step: number) => mix(x0, x1, step / STEPS)
    const toY = (y: number) => EDGE + y * k

    ctx.fillStyle = 'rgba(48,66,92,.55)'
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    ctx.fillStyle = 'rgba(70,56,52,.45)'
    ctx.fillRect(x0, toY(FLOOR), x1 - x0, y1 - toY(FLOOR))

    ctx.save()
    ctx.beginPath()
    ctx.rect(x0, y0, x1 - x0, y1 - y0)
    ctx.clip()
    ctx.globalAlpha = 0.2
    ghosts.forEach((path, i) => {
      pen.poly(path.map((value, step): Point => [toX(step * 2), toY(ZERO - value * 0.9)]),
        i % 3 ? '#a7c0d8' : '#7fd69a', 1)
    })
    ctx.globalAlpha = 1
    paths.forEach((path, i) => {
      pen.poly(path.map((value, step): Point => [toX(step), toY(ZERO + 4 - value)]),
        active[i].color, active[i].width)
    })
    ctx.restore()

    for (const [y, color] of LEVELS) pen.line([x0, toY(y)], [x1, toY(y)], color, 1.8, [8, 5])
    paths.forEach((path, i) => {
      const y = clamp(toY(ZERO + 4 - path[path.length - 1]), y0 + 8, y1 - 8)

      pen.glow(toX(path.length - 1), y, 9, active[i].color, 0.9)
    })
  }

  return {
    designWidth: chartWidth(DESIGN.width),
    // 停用動態時至少走完大半條路，畫面才看得出在做什麼
    settle: 14,
    frame: (view, dt) => {
      run(dt * (params().speed ?? 1))
      draw(view)
    },
  }
})
