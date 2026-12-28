import { clamp, wave } from '../core/math'
import { createPen, translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createSprite, ROBOT } from '../core/sprites'
import type { ParadeLane, RobotParadeParams } from './types'

const WIDTH = 420
const LANE = { height: 74, floor: 48, bar: 56 }
const MAX_LANES = 4
const SEGMENTS = 12
/** 一步幾秒 */
const STEP = 0.19
/** 前後兩個機器人至少隔這麼遠 */
const GAP = 30
const PIXEL = 2.3
const COLORS = ['#ff8f6b', '#6fe3c1', '#ff4f6d', '#ffc56b', '#8fa8ff', '#ff8fb8', '#9fe0c0', '#b99bf0', '#ffab80', '#86c4dc']
const LANES: readonly ParadeLane[] = [{ name: '', value: 0.72 }, { name: '', value: 0.45 }, { name: '', value: 0.9 }]

/** 一條路：機器人排隊往前走，下面的進度條走到哪裡，隊伍最前面就到哪裡 */
export default defineSketch<RobotParadeParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 3)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 10, color: '#ffffff', weight: 600, glow: [[0.18, 'b3'], [0.45, '38']] })
  const sprites = COLORS.map((color) => ROBOT.map((sprite) => createSprite(sprite, { pixel: PIXEL, color, light: '#ffffff' })))
  /** 每個機器人的步伐錯開，才不會像同一個人 */
  const habits = Array.from({ length: MAX_LANES * 14 }, () => ({ phase: random.range(0, 9), hop: random.next() < 0.18 }))
  const starts = Array.from({ length: MAX_LANES }, () => random.index(COLORS.length))
  let time = 0

  const drawBar = (name: string, value: number, top: number) => {
    const pitch = WIDTH / SEGMENTS

    for (let i = 0; i < SEGMENTS; i++) {
      const share = clamp(value * SEGMENTS - i)

      pen.rect(i * pitch, top + LANE.bar, pitch - 3, 2.6, 'rgba(255,255,255,.14)')
      if (share) pen.rect(i * pitch, top + LANE.bar, (pitch - 3) * share, 2.6, COLORS[0])
    }

    if (name) pen.text(name, 0, top + 69, { color: COLORS[0] })
    pen.text(`${Math.round(value * 100)}%`, WIDTH - 3, top + 69, { align: 'right', color: name ? '#ffffff' : translucent('#ffffff', 0.55) })
  }

  const drawRobot = (lane: number, at: number, x: number, top: number) => {
    const color = (starts[lane] + at) % COLORS.length
    const { phase, hop } = habits[(lane * 14 + at) % habits.length]
    const pose = Math.floor(time / STEP + phase) % 2
    const lift = hop ? Math.max(0, wave(time * 2.2, phase)) * 9 : 0
    const y = top + LANE.floor - lift

    for (const [i, length] of [11, 16, 9].entries()) {
      const drift = (time * 26 + phase * 7 + i * 5) % 8

      pen.rect(x - 18 - length - drift, y - 24 + i * 7, length, 1, translucent(COLORS[color], 0.5))
    }

    sprites[color][pose](pen, x + Math.sin(time * 1.3 + phase) * 1.5, y)
    pen.glow(x, y - PIXEL * 12.5, 7, '#ffffff', 0.55)
  }

  return {
    design: () => {
      const count = clamp((params().lanes ?? LANES).length, 1, MAX_LANES)

      return [WIDTH, count * LANE.height]
    },
    frame: (_, dt) => {
      const { speed = 1, lanes = LANES, robots = 10 } = params()

      time += dt * speed

      lanes.slice(0, MAX_LANES).forEach(({ name, value }, lane) => {
        const top = lane * LANE.height
        const front = clamp(value) * WIDTH - 14
        const count = Math.min(Math.round(robots), 1 + Math.floor(Math.max(0, front - 30) / GAP))
        const gap = count > 1 ? Math.max(GAP, (front - 30) / count) : 0

        for (let i = count - 1; i >= 0; i--) drawRobot(lane, i, Math.max(16, front - i * gap), top)
        drawBar(name, clamp(value), top)
      })
    },
  }
})
