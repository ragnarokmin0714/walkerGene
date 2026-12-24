import { clamp, ease } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth, createTerminalPen, INK } from '../core/terminal'
import type { LagBarsParams } from './types'
import type { StageView } from '../core/stage'

const DESIGN_WIDTH = 520
const REFRESH_SECONDS = 0.3
/** 左右各錯開幾格來比 */
const REACH = 20
const BARS = REACH * 2 + 1
/** 模擬：兩條線各留幾點、走勢多平滑 */
const LENGTH = 240
const SMOOTH = 0.72
/** 零線的高度（佔畫布的比例）、最高的長條離上緣多遠 */
const ZERO = 0.62
const HEADROOM = 54

/** 兩條走勢，第二條是第一條晚幾步的樣子再加上雜訊 */
function createPair(seed: number) {
  const random = createRandom(seed)
  const source: number[] = []
  const hiss: number[] = []

  const step = () => {
    source.push((source.at(-1) ?? 0) * SMOOTH + random.gauss())
    hiss.push((hiss.at(-1) ?? 0) * SMOOTH + random.gauss())
    if (source.length > LENGTH + REACH * 2) for (const list of [source, hiss]) list.shift()
  }

  for (let i = 0; i < LENGTH + REACH * 2; i++) step()

  /** 把第二條往左或往右推 REACH 步以內，每一種推法各算一次有多像 */
  const correlate = (shift: number, noise: number): number[] => {
    const first = source.slice(REACH, REACH + LENGTH)
    const second = first.map((_, i) => source[REACH + i - shift] * (1 - noise) + hiss[REACH + i] * noise)
    const power = (list: readonly number[]) => list.reduce((sum, value) => sum + value * value, 0)
    const scale = Math.sqrt(power(first) * power(second)) || 1

    return Array.from({ length: BARS }, (_, bar) => {
      const lag = bar - REACH
      let sum = 0

      for (let i = Math.max(0, -lag); i < Math.min(LENGTH, LENGTH - lag); i++) sum += first[i] * second[i + lag]

      return sum / scale
    })
  }

  return { step, correlate }
}

export default defineSketch<LagBarsParams>(({ ctx, env, initial, params }) => {
  let wait = 0
  let targets: readonly number[] = []
  const shown = new Float32Array(BARS)
  const pair = createPair(initial.seed ?? 9)
  const pen = createTerminalPen(ctx, env.fonts)

  const refresh = () => {
    const { shift = 3, noise = 0.3, values } = params()

    targets = values ?? pair.correlate(clamp(Math.round(shift), -REACH, REACH), clamp(noise))
  }

  const draw = ({ width, height, still }: StageView, dt: number) => {
    const { range } = params()
    const [x0, x1] = [12, width - 12]
    const zero = height * ZERO
    const pitch = (x1 - x0) / BARS
    const best = targets.indexOf(Math.max(...targets))

    targets.forEach((target, i) => {
      shown[i] = still ? target : ease(shown[i], target, dt, 0.25)

      const size = shown[i] * (zero - HEADROOM)

      if (i === best) ctx.fillStyle = INK.yellow
      else ctx.fillStyle = shown[i] > 0 ? '#5aa6dc' : INK.redDark
      ctx.fillRect(x0 + i * pitch + 0.8, size > 0 ? zero - size : zero, pitch - 1.6, Math.abs(size))
    })

    pen.line([x0, zero], [x1, zero], INK.dim, 1.2)
    pen.line([width / 2, 34], [width / 2, height - 28], '#cfd6e2', 1.2, [3, 4])
    pen.text(
      `ρ ${targets[best].toFixed(2)}`,
      clamp(x0 + (best + 0.5) * pitch, 30, width - 30),
      zero - shown[best] * (zero - HEADROOM) - 6,
      { color: INK.yellow, align: 'center', weight: 800 },
    )

    range?.forEach((label, i) => {
      pen.text(label, [x0, width / 2, x1][i], height - 10, { align: (['left', 'center', 'right'] as const)[i] })
    })
  }

  refresh()

  return {
    designWidth: chartWidth(DESIGN_WIDTH),
    frame: (view, dt) => {
      wait -= dt * (params().speed ?? 1)

      if (wait < 0) {
        wait = REFRESH_SECONDS
        pair.step()
        refresh()
      }

      draw(view, dt)
    },
    update: refresh,
  }
})
