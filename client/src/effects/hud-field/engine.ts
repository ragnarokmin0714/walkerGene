import { clamp, ease } from '../core/math'
import { createPageView } from '../core/page-view'
import { defineSketch } from '../core/sketch'
import { INSTRUMENTS, type Readings } from './instruments'
import type { HudFieldParams } from './types'

/** 每秒捲幾像素算全速 */
const FULL = 2600
const SAMPLES = 60
const INK = 'rgba(255, 255, 255, 0.78)'

export default defineSketch<HudFieldParams>(({ ctx, env, params, redraw }) => {
  const page = createPageView(ctx.canvas)
  const listeners = new AbortController()
  const speeds = Array.from({ length: SAMPLES }, () => 0)
  let pointer: Readings['pointer'] = [0, 0]
  let last: number | null = null
  let [time, spin, speed] = [0, 0, 0]
  let isStill = false

  window.addEventListener('pointermove', ({ clientX, clientY }) => {
    pointer = [clientX, clientY]
  }, { signal: listeners.signal, passive: true })

  // 動畫停住時，捲動還是要重畫，儀器才會留在自己的位置
  window.addEventListener('scroll', () => isStill && redraw(), { signal: listeners.signal, passive: true })

  return {
    settle: 1,
    dispose: () => listeners.abort(),
    frame: ({ width, height, still }, dt) => {
      const { top, height: total } = page()
      const moved = last === null || !dt ? 0 : Math.abs(top - last) / dt
      const scale = clamp(width / 1280, 0.5, 1)

      isStill = still
      last = top
      time += dt
      speed = ease(speed, clamp(moved / FULL), dt, moved ? 0.08 : 0.5)
      spin += dt * (0.22 + speed * 5)
      speeds.push(speed)
      speeds.shift()

      const readings: Readings = {
        time, spin, pointer, speeds, screen: [width, height], progress: clamp(top / Math.max(1, total - height)),
      }

      ctx.strokeStyle = INK
      ctx.fillStyle = INK
      ctx.font = `600 11px ${env.fonts.mono}`
      for (const { kind, x, y, size, drift = 0 } of params().marks) {
        // 慢半拍的儀器以自己到畫面中央的那一刻為準
        const middle = y * total - top - height / 2
        const at = height / 2 + middle * (1 - drift)

        if (at < -size * 1.4 || at > height + size * 1.4) continue

        ctx.save()
        ctx.translate(x * width, at)
        INSTRUMENTS[kind](ctx, size * scale, readings)
        ctx.restore()
      }
    },
  }
})
