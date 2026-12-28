import { clamp, ease, smooth, wave } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { DriftDashesParams } from './types'

const DESIGN = [360, 236] as const
const FIELD = { width: 360, height: 196 }
const TABS = { top: 208, height: 24, width: 116, gap: 6 }
const LINES = 17
/** 每個步驟幾秒 */
const EACH = 4.2
const GREY = '#8f8b7c'

interface Dash {
  x: number
  y: number
  /** 原本的位置 */
  home: readonly [number, number]
  /** 排整齊時靠到哪一行 */
  line: number
  pace: number
  length: number
  angle: number
}

/** 紙上的短線：先被水流推散，再一行一行排整齊，最後回到原來的地方重來 */
export default defineSketch<DriftDashesParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 5)
  const pen = createPaperPen(ctx, env.fonts)
  const count = Math.round(clamp(initial.count ?? 620, 100, 1600))
  const dashes = Array.from({ length: count }, (): Dash => {
    const home = [random.range(0, FIELD.width), random.range(4, FIELD.height - 4)] as const

    return {
      x: home[0], y: home[1], home, line: (random.index(LINES) + 0.5) / LINES * FIELD.height,
      pace: random.range(0.6, 1.5), length: random.range(2, 6.5), angle: 0,
    }
  })
  let time = 0

  /** 水流：整體往右，加上幾個慢慢移動的漩渦 */
  const flowAt = (x: number, y: number) => {
    const [u, v] = [x / 52, y / 44]

    return [
      26 + 24 * wave(v + time * 0.35, 2) + 14 * Math.cos(u + time * 0.5),
      26 * wave(u * 0.8 - time * 0.28, 5) + 12 * Math.sin(v * 1.4 + time * 0.4),
    ]
  }

  const move = (dash: Dash, step: number, dt: number) => {
    const { home, line, pace } = dash

    if (step === 0) {
      const [vx, vy] = flowAt(dash.x, dash.y)

      dash.x += vx * pace * dt
      dash.y = clamp(dash.y + vy * pace * dt, 2, FIELD.height - 2)
      dash.angle = Math.atan2(vy, vx)
    } else if (step === 1) {
      dash.x += 30 * pace * dt
      dash.y = ease(dash.y, line, dt, 0.5 / pace)
      dash.angle = ease(dash.angle, 0, dt, 0.3)
    } else {
      dash.x = ease(dash.x, home[0], dt, 0.55 / pace)
      dash.y = ease(dash.y, home[1], dt, 0.55 / pace)
      dash.angle = ease(dash.angle, 0, dt, 0.4)
    }

    if (dash.x > FIELD.width + 4) dash.x -= FIELD.width + 8
  }

  const drawTabs = (names: readonly string[], step: number, share: number) => {
    names.forEach((name, i) => {
      const x = i * (TABS.width + TABS.gap)
      const isOn = i === step

      pen.box([x, TABS.top, TABS.width, TABS.height], { stroke: isOn ? PAPER.ink : PAPER.faint, radius: 0 })
      if (isOn) pen.rect(x, TABS.top, TABS.width * smooth(share), TABS.height, 'rgba(23,20,15,.22)')
      pen.text(name, x + 8, TABS.top + 15.5, { size: 10, weight: isOn ? 800 : 400, color: isOn ? PAPER.ink : PAPER.dim })
    })
  }

  return {
    design: DESIGN,
    settle: 3,
    frame: (_, dt) => {
      const { speed = 1, steps } = params()

      time += dt * speed

      const step = Math.floor(time / EACH) % 3

      for (let i = 1; i < LINES; i++) {
        const y = i / LINES * FIELD.height

        pen.line([0, y], [FIELD.width, y], 'rgba(23,20,15,.07)', 1)
      }

      ctx.lineCap = 'round'

      for (const dash of dashes) {
        move(dash, step, dt * speed)

        const [cos, sin] = [Math.cos(dash.angle) * dash.length / 2, Math.sin(dash.angle) * dash.length / 2]

        pen.line([dash.x - cos, dash.y - sin], [dash.x + cos, dash.y + sin], dash.pace > 1.1 ? PAPER.ink : GREY, dash.pace * 1.05)
      }

      ctx.lineCap = 'butt'
      if (steps) drawTabs(steps, step, time % EACH / EACH)
    },
  }
})
